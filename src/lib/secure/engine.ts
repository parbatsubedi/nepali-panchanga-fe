/** Encrypts what goes out, decrypts what comes in, and keeps the key state. */
import type { Account } from "./account";
import { ApiError, createApi, type Api } from "./api";
import { bigEndian, fromBase64, random, text, toBase64, utf8, type Bytes } from "./bytes";
import {
  acceptSession,
  deviceRecordBytes,
  dhKeys,
  kemKeys,
  newChain,
  open,
  prekeyBytes,
  receiveKey,
  seal,
  sendKey,
  sign,
  signedBytes,
  startSession,
  verify,
  type Bundle,
  type Chain,
  type KeyPair,
  type SessionHeader,
} from "./protocol";
import type { Store } from "./store";
import type { Device, Envelope, Member, Message, Roster } from "./types";

const ONE_TIME_BATCH = 30;
const LOW_STOCK = 20;
/** A sending session is replaced after this, to limit what one stolen key reads. */
const SESSION_LIFE = 7 * 24 * 60 * 60 * 1000;

/** What is inside an encrypted message. */
export type Content =
  | { type: "text"; text: string }
  | { type: "sender-key"; keyId: string; epoch: number; chainKey: string; next: number }
  | { type: "media-key"; callId: string; key: string };

type Outgoing = { header: SessionHeader; id: string; chain: Chain; made: number };
type PairWire = { t: "pair"; sid: string; header: SessionHeader; n: number; iv: string; ciphertext: string };
type GroupWire = { t: "group"; keyId: string; n: number; iv: string; ciphertext: string; signature: string };
type SenderKey = { keyId: string; epoch: number; chain: Chain; sharedWith: string[] };
type Sent = { id: string; created_at: string };

export type MediaKey = { callId: string; deviceId: string; key: string };

export type Engine = ReturnType<typeof createEngine>;

export function createEngine(store: Store, base: string, account: Account) {
  const api: Api = createApi(base, account.token);
  const scope = `u:${account.username}:`;
  const listeners = new Set<(key: MediaKey) => void>();
  let queue: Promise<unknown> = Promise.resolve();

  /** Key state is read, changed and written by one operation at a time. */
  function serial<T>(work: () => Promise<T>): Promise<T> {
    const run = queue.then(work);
    queue = run.catch(() => {});
    return run;
  }

  /* ---------- Prekeys ---------- */

  function signedPrekey(kind: "ec" | "kem", prekeyClass: "signed" | "one-time", keyId: number, pair: KeyPair) {
    const signature = sign(account.signing.secretKey, prekeyBytes(prekeyClass, kind, keyId, pair.publicKey));
    return { key_id: keyId, public_key: toBase64(pair.publicKey), signature: toBase64(signature) };
  }

  /** Makes sure the server has keys for others to start a session with this device. */
  async function publishPrekeys() {
    return serial(async () => {
      const stock = await api.get<{ one_time_kem: number; one_time_ec: number }>("/keys/count");
      const last = (await store.get<number>(`${scope}prekey-id`)) ?? 0;
      if (last > 0 && Math.min(stock.one_time_ec, stock.one_time_kem) >= LOW_STOCK) return;
      const entries: [string, unknown][] = [];
      const upload: Record<string, unknown> = {};
      if (last === 0) {
        const signedEc = dhKeys();
        const lastResort = kemKeys();
        entries.push([`${scope}signed-ec:1`, signedEc], [`${scope}kem-last:1`, lastResort]);
        upload.signed_ec = signedPrekey("ec", "signed", 1, signedEc);
        upload.last_resort_kem = signedPrekey("kem", "signed", 1, lastResort);
      }
      const ec = [];
      const kem = [];
      for (let id = last + 1; id <= last + ONE_TIME_BATCH; id++) {
        const ecPair = dhKeys();
        const kemPair = kemKeys();
        entries.push([`${scope}ec:${id}`, ecPair], [`${scope}kem:${id}`, kemPair]);
        ec.push({ key_id: id, public_key: toBase64(ecPair.publicKey) });
        kem.push(signedPrekey("kem", "one-time", id, kemPair));
      }
      entries.push([`${scope}prekey-id`, last + ONE_TIME_BATCH]);
      // Private halves are saved before anyone can be given the public ones.
      await store.write(entries);
      await api.put("/keys", { ...upload, one_time_ec: ec, one_time_kem: kem });
    });
  }

  /* ---------- Rosters: who is in, checked against their identity keys ---------- */

  const genuine = (member: Member, device: Device) =>
    !!device.identity_signature &&
    verify(
      fromBase64(member.identity_key),
      deviceRecordBytes(member.username, fromBase64(device.signing_key), fromBase64(device.dh_key)),
      fromBase64(device.identity_signature),
    );

  /** Devices a server made up are dropped, and a changed identity key is remembered. */
  async function roster(conversationId: string) {
    const fetched = await api.get<Roster>(`/conversations/${conversationId}`);
    const changed: string[] = [];
    for (const member of fetched.members) {
      const pinKey = `${scope}pin:${member.user_id}`;
      const pinned = await store.get<string>(pinKey);
      if (pinned !== member.identity_key) {
        if (pinned) changed.push(member.username);
        await store.write([[pinKey, member.identity_key]]);
      }
      member.devices = (member.devices ?? []).filter((device) => genuine(member, device));
    }
    return { ...fetched, changed };
  }

  const others = (current: Roster) =>
    current.members.flatMap((member) =>
      (member.devices ?? []).filter((device) => device.id !== account.deviceId).map((device) => ({ member, device })),
    );

  /* ---------- One device to one device ---------- */

  const pairContext = (conversationId: string, from: string, to: string, sessionId: string, n: number) =>
    signedBytes("pair", utf8(conversationId), utf8(from), utf8(to), utf8(sessionId), bigEndian(n, 8));

  /** Encrypts content separately for each of the given devices. */
  async function sealFor(conversationId: string, targets: { member: Member; device: Device }[], content: Content) {
    const sessions = new Map<string, Outgoing>();
    const missing = new Map<string, Member>();
    for (const { member, device } of targets) {
      const session = await store.get<Outgoing>(`${scope}out:${device.id}`);
      if (session && Date.now() - session.made < SESSION_LIFE) sessions.set(device.id, session);
      else missing.set(member.user_id, member);
    }
    for (const member of missing.values()) {
      const claim = await api.post<{ identity_key: string; devices: Bundle[] }>(`/users/${member.user_id}/prekey-bundles`);
      // The identity key is the one already checked against the roster, not the reply's.
      for (const bundle of claim.devices) {
        if (sessions.has(bundle.device_id)) continue;
        const started = startSession(
          { senderDeviceId: account.deviceId, recipientDeviceId: bundle.device_id },
          account.dh,
          bundle,
          fromBase64(member.identity_key),
          member.username,
        );
        sessions.set(bundle.device_id, {
          header: started.header,
          id: toBase64(random(16)),
          chain: newChain(started.rootKey),
          made: Date.now(),
        });
      }
    }
    const recipients = [];
    const entries: [string, unknown][] = [];
    for (const { device } of targets) {
      const session = sessions.get(device.id);
      if (!session) continue;
      const { messageKey, n, chain } = sendKey(session.chain);
      const sealed = await seal(
        messageKey,
        utf8(JSON.stringify(content)),
        pairContext(conversationId, account.deviceId, device.id, session.id, n),
      );
      const wire: PairWire = { t: "pair", sid: session.id, header: session.header, n, ...sealed };
      recipients.push({ device_id: device.id, ciphertext: toBase64(utf8(JSON.stringify(wire))) });
      entries.push([`${scope}out:${device.id}`, { ...session, chain }]);
    }
    await store.write(entries);
    return recipients;
  }

  async function openPair(envelope: Envelope, wire: PairWire, sender: Device, entries: [string, unknown][]) {
    const key = `${scope}in:${envelope.sender_device_id}:${wire.sid}`;
    let chain = await store.get<Chain>(key);
    const used: [string, unknown][] = [];
    if (!chain) {
      const { header } = wire;
      const signedEc = await store.get<KeyPair>(`${scope}signed-ec:${header.signed_ec_id}`);
      const kemKey = `${scope}${header.kem_last_resort ? "kem-last" : "kem"}:${header.kem_id}`;
      const kem = await store.get<KeyPair>(kemKey);
      const oneTimeKey = `${scope}ec:${header.one_time_ec_id}`;
      const oneTimeEc = header.one_time_ec_id === undefined ? undefined : await store.get<KeyPair>(oneTimeKey);
      if (!signedEc || !kem) throw new Error("The prekey is gone");
      const root = acceptSession(
        { senderDeviceId: envelope.sender_device_id, recipientDeviceId: account.deviceId },
        header,
        fromBase64(sender.dh_key),
        { dh: account.dh, signedEc, kem, oneTimeEc },
      );
      chain = newChain(root);
      // One-time keys are destroyed as soon as they have been used.
      if (!header.kem_last_resort) used.push([kemKey, undefined]);
      if (oneTimeEc) used.push([oneTimeKey, undefined]);
    }
    const received = receiveKey(chain, wire.n);
    const plain = await open(
      received.messageKey,
      wire.iv,
      wire.ciphertext,
      pairContext(envelope.conversation_id, envelope.sender_device_id, account.deviceId, wire.sid, wire.n),
    );
    // Nothing is destroyed unless the message really opened.
    entries.push(...used, [key, received.chain]);
    return JSON.parse(text(plain)) as Content;
  }

  /* ---------- Group messages: each sender has a key of their own ---------- */

  const groupContext = (conversationId: string, deviceId: string, epoch: number, keyId: string, n: number) =>
    signedBytes("group", utf8(conversationId), utf8(deviceId), bigEndian(epoch, 8), utf8(keyId), bigEndian(n, 8));

  const groupSigned = (context: Bytes, wire: { iv: string; ciphertext: string }) =>
    signedBytes("group-message", context, fromBase64(wire.iv), fromBase64(wire.ciphertext));

  async function sendGroup(current: Roster, plain: string): Promise<Sent> {
    const stateKey = `${scope}sender:${current.id}`;
    let state = await store.get<SenderKey>(stateKey);
    // A removal or lost device raises the epoch; the old key is then never used again.
    if (!state || state.epoch !== current.epoch) {
      state = { keyId: toBase64(random(16)), epoch: current.epoch, chain: newChain(random(32)), sharedWith: [] };
      await store.write([[stateKey, state]]);
    }
    const shared = new Set(state.sharedWith);
    const fresh = others(current).filter(({ device }) => !shared.has(device.id));
    if (fresh.length > 0) {
      const recipients = await sealFor(current.id, fresh, {
        type: "sender-key",
        keyId: state.keyId,
        epoch: state.epoch,
        chainKey: toBase64(state.chain.chainKey),
        next: state.chain.next,
      });
      if (recipients.length > 0) {
        await api.post(`/conversations/${current.id}/messages`, { client_id: toBase64(random(16)), kind: "key", recipients });
      }
      state.sharedWith.push(...recipients.map((recipient) => recipient.device_id));
    }
    const { messageKey, n, chain } = sendKey(state.chain);
    await store.write([[stateKey, { ...state, chain }]]);
    const context = groupContext(current.id, account.deviceId, state.epoch, state.keyId, n);
    const sealed = await seal(messageKey, utf8(JSON.stringify({ type: "text", text: plain })), context);
    const signature = toBase64(sign(account.signing.secretKey, groupSigned(context, sealed)));
    const wire: GroupWire = { t: "group", keyId: state.keyId, n, signature, ...sealed };
    return api.post<Sent>(`/conversations/${current.id}/messages`, {
      client_id: toBase64(random(16)),
      kind: "message",
      epoch: state.epoch,
      ciphertext: toBase64(utf8(JSON.stringify(wire))),
    });
  }

  async function openGroup(envelope: Envelope, wire: GroupWire, sender: Device, entries: [string, unknown][]) {
    const key = `${scope}peer:${envelope.conversation_id}:${envelope.sender_device_id}:${wire.keyId}`;
    const state = await store.get<{ epoch: number; chain: Chain }>(key);
    if (!state || state.epoch !== envelope.epoch) throw new Error("The sender's key has not arrived");
    const context = groupContext(envelope.conversation_id, envelope.sender_device_id, state.epoch, wire.keyId, wire.n);
    // Members share the chain, so only the signature proves who wrote it.
    if (!verify(fromBase64(sender.signing_key), groupSigned(context, wire), fromBase64(wire.signature))) {
      throw new Error("The signature is wrong");
    }
    const received = receiveKey(state.chain, wire.n);
    const plain = await open(received.messageKey, wire.iv, wire.ciphertext, context);
    entries.push([key, { epoch: state.epoch, chain: received.chain }]);
    return JSON.parse(text(plain)) as Content;
  }

  /* ---------- Sending and receiving ---------- */

  const messageKey = (message: Message) => `${scope}msg:${message.conversationId}:${message.sentAt}:${message.id}`;

  async function sendPairs(conversationId: string, plain: string) {
    const current = await roster(conversationId);
    const targets = others(current);
    if (!current.members.some((member) => member.user_id !== account.userId && member.devices?.length)) {
      throw new ApiError(409, "NO_DEVICE", "The other person has no device to receive this");
    }
    const recipients = await sealFor(conversationId, targets, { type: "text", text: plain });
    return api.post<Sent>(`/conversations/${conversationId}/messages`, {
      client_id: toBase64(random(16)),
      kind: "message",
      recipients,
    });
  }

  function send(conversationId: string, plain: string) {
    return serial(async () => {
      const attempt = async () => {
        const current = await roster(conversationId);
        return current.kind === "direct" ? sendPairs(conversationId, plain) : sendGroup(current, plain);
      };
      let sent: Sent;
      try {
        sent = await attempt();
      } catch (error) {
        // The members or their devices changed in between: look again, once.
        if (!(error instanceof ApiError && ["EPOCH_MISMATCH", "DEVICE_LIST_MISMATCH"].includes(error.code))) throw error;
        sent = await attempt();
      }
      const message: Message = {
        id: sent.id,
        conversationId,
        senderUserId: account.userId,
        senderName: account.username,
        text: plain,
        sentAt: new Date(sent.created_at).toISOString(),
        mine: true,
      };
      await store.write([[messageKey(message), message]]);
      return message;
    });
  }

  /** Reads everything waiting; each message is saved before it is acknowledged. */
  function sync() {
    return serial(async () => {
      let changed = false;
      for (;;) {
        const envelopes = await api.get<Envelope[]>("/inbox");
        if (envelopes.length === 0) return changed;
        const rosters = new Map<string, Roster | null>();
        for (const envelope of envelopes) {
          if (!rosters.has(envelope.conversation_id)) {
            rosters.set(
              envelope.conversation_id,
              await roster(envelope.conversation_id).catch((error) => {
                // No longer a member: nothing to read this with.
                if (error instanceof ApiError && error.status === 404) return null;
                throw error;
              }),
            );
          }
          changed = (await receive(envelope, rosters.get(envelope.conversation_id) ?? null)) || changed;
        }
        await api.post("/inbox/ack", { message_ids: envelopes.map((envelope) => envelope.message_id) });
      }
    });
  }

  async function receive(envelope: Envelope, current: Roster | null) {
    const doneKey = `${scope}done:${envelope.message_id}`;
    if (!current || (await store.get(doneKey))) return false;
    const member = current.members.find((candidate) => candidate.user_id === envelope.sender_user_id);
    const sender = member?.devices?.find((device) => device.id === envelope.sender_device_id);
    const entries: [string, unknown][] = [[doneKey, true]];
    let content: Content | null = null;
    try {
      if (!member || !sender) throw new Error("Unknown sender");
      const wire = JSON.parse(text(fromBase64(envelope.ciphertext))) as PairWire | GroupWire;
      content =
        wire.t === "pair"
          ? await openPair(envelope, wire, sender, entries)
          : await openGroup(envelope, wire, sender, entries);
    } catch (error) {
      console.warn("could not decrypt a message", error);
    }
    let arrived: MediaKey | null = null;
    if (content?.type === "sender-key") {
      entries.push([
        `${scope}peer:${envelope.conversation_id}:${envelope.sender_device_id}:${content.keyId}`,
        { epoch: content.epoch, chain: newChain(fromBase64(content.chainKey), content.next) },
      ]);
    } else if (content?.type === "media-key") {
      arrived = { callId: content.callId, deviceId: envelope.sender_device_id, key: content.key };
      entries.push([`${scope}media:${arrived.callId}:${arrived.deviceId}`, arrived]);
    } else if (envelope.kind === "message") {
      const message: Message = {
        id: envelope.message_id,
        conversationId: envelope.conversation_id,
        senderUserId: envelope.sender_user_id,
        senderName: member?.username ?? "?",
        text: content?.type === "text" ? content.text : "",
        sentAt: new Date(envelope.created_at).toISOString(),
        mine: envelope.sender_user_id === account.userId,
        failed: content?.type !== "text",
      };
      entries.push([messageKey(message), message]);
    }
    await store.write(entries);
    if (arrived) for (const listener of listeners) listener(arrived);
    return envelope.kind === "message";
  }

  /* ---------- Call keys ---------- */

  /** Sends this device's frame key for a call to the devices of the conversation. */
  function shareMediaKey(conversationId: string, callId: string, key: Bytes, onlyDevice?: string) {
    return serial(async () => {
      const current = await roster(conversationId);
      const targets = others(current).filter(({ device }) => !onlyDevice || device.id === onlyDevice);
      if (targets.length === 0) return;
      const recipients = await sealFor(conversationId, targets, { type: "media-key", callId, key: toBase64(key) });
      if (recipients.length === 0) return;
      await api.post(`/conversations/${conversationId}/messages`, { client_id: toBase64(random(16)), kind: "key", recipients });
    });
  }

  return {
    api,
    account,
    publishPrekeys,
    roster,
    send,
    sync,
    shareMediaKey,
    history: (conversationId: string) => store.list<Message>(`${scope}msg:${conversationId}:`),
    mediaKeys: (callId: string) => store.list<MediaKey>(`${scope}media:${callId}:`),
    onMediaKey(listener: (key: MediaKey) => void) {
      listeners.add(listener);
      return () => void listeners.delete(listener);
    },
  };
}
