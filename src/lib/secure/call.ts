/**
 * A LiveKit call whose frames are encrypted in this browser, with one key per
 * participant. The keys travel over the encrypted message channel, never
 * through the media server.
 */
import {
  BaseKeyProvider,
  createKeyMaterialFromBuffer,
  isE2EESupported,
  Room,
  RoomEvent,
} from "livekit-client";
import { fromBase64, random, type Bytes } from "./bytes";
import type { Engine, MediaKey } from "./engine";
import type { Ticket } from "./types";

class DeviceKeys extends BaseKeyProvider {
  constructor() {
    // Never give up on a participant: their key may arrive after their first frames.
    super({ sharedKey: false, failureTolerance: -1 });
  }

  async set(key: Bytes, deviceId: string) {
    this.onSetEncryptionKey(await createKeyMaterialFromBuffer(key.buffer), deviceId);
  }
}

export type CallSession = {
  room: Room;
  /** Call after the members changed: makes and shares a new key. */
  rekey: () => Promise<void>;
  leave: () => Promise<void>;
};

export async function joinCall(engine: Engine, conversationId: string, ticket: Ticket, video: boolean): Promise<CallSession> {
  // Without frame encryption the media server could see everything, so no call at all.
  if (!isE2EESupported()) throw new Error("unsupported-browser");
  const keys = new DeviceKeys();
  const worker = new Worker(new URL("livekit-client/e2ee-worker", import.meta.url), { type: "module" });
  const room = new Room({ encryption: { keyProvider: keys, worker }, adaptiveStream: true, dynacast: true });
  const callId = ticket.call.id;
  let mine = random(32);
  let epoch = ticket.epoch;

  const apply = (key: MediaKey) => {
    if (key.callId === callId) void keys.set(fromBase64(key.key), key.deviceId);
  };
  const stopListening = engine.onMediaKey(apply);

  async function announce(onlyDevice?: string) {
    if (ticket.can_publish) await engine.shareMediaKey(conversationId, callId, mine, onlyDevice);
  }

  async function leave() {
    stopListening();
    await room.disconnect();
    worker.terminate();
  }

  try {
    await keys.set(mine, engine.account.deviceId);
    (await engine.mediaKeys(callId)).forEach(apply);
    await room.setE2EEEnabled(true);
    // Someone who arrives later needs this device's key.
    room.on(RoomEvent.ParticipantConnected, (participant) => void announce(participant.identity));
    await room.connect(ticket.url, ticket.token);
    await announce();
    await engine.sync();
    if (ticket.can_publish) {
      await room.localParticipant.setMicrophoneEnabled(true);
      if (video) await room.localParticipant.setCameraEnabled(true);
    }
  } catch (error) {
    await leave();
    throw error;
  }

  return {
    room,
    leave,
    async rekey() {
      const current = await engine.roster(conversationId);
      if (current.epoch === epoch || !ticket.can_publish) return;
      epoch = current.epoch;
      mine = random(32);
      await announce();
      await keys.set(mine, engine.account.deviceId);
    },
  };
}
