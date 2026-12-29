import { describe, expect, it } from "vitest";
import { fromBase64, toBase64, utf8, text } from "../../src/lib/secure/bytes";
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
  signingKeys,
  startSession,
  type Bundle,
} from "../../src/lib/secure/protocol";

const parties = { senderDeviceId: "a", recipientDeviceId: "b" };

function recipient() {
  const identity = signingKeys();
  const signing = signingKeys();
  const keys = { dh: dhKeys(), signedEc: dhKeys(), kem: kemKeys(), oneTimeEc: dhKeys() };
  const signed = (kind: "ec" | "kem", publicKey: Uint8Array<ArrayBuffer>) => ({
    key_id: 1,
    public_key: toBase64(publicKey),
    signature: toBase64(sign(signing.secretKey, prekeyBytes(kind === "kem" ? "one-time" : "signed", kind, 1, publicKey))),
  });
  const bundle: Bundle = {
    device_id: "b",
    signing_key: toBase64(signing.publicKey),
    dh_key: toBase64(keys.dh.publicKey),
    identity_signature: toBase64(sign(identity.secretKey, deviceRecordBytes("sita", signing.publicKey, keys.dh.publicKey))),
    signed_ec: signed("ec", keys.signedEc.publicKey),
    kem: signed("kem", keys.kem.publicKey),
    kem_is_last_resort: false,
    one_time_ec: { key_id: 1, public_key: toBase64(keys.oneTimeEc.publicKey) },
  };
  return { identity, keys, bundle };
}

describe("session setup", () => {
  it("gives both sides the same key, and nobody else", () => {
    const sender = dhKeys();
    const { identity, keys, bundle } = recipient();
    const { rootKey, header } = startSession(parties, sender, bundle, identity.publicKey, "sita");
    expect(acceptSession(parties, header, sender.publicKey, keys)).toEqual(rootKey);
    expect(acceptSession(parties, header, sender.publicKey, recipient().keys)).not.toEqual(rootKey);
  });

  it("refuses keys the owner did not sign", () => {
    const { identity, bundle } = recipient();
    const stranger = signingKeys();
    expect(() => startSession(parties, dhKeys(), bundle, stranger.publicKey, "sita")).toThrow();
    expect(() => startSession(parties, dhKeys(), bundle, identity.publicKey, "other")).toThrow();
    const swapped = { ...bundle, kem: { ...bundle.kem!, public_key: toBase64(kemKeys().publicKey) } };
    expect(() => startSession(parties, dhKeys(), swapped, identity.publicKey, "sita")).toThrow();
  });
});

describe("chains", () => {
  it("reads messages out of order, each only once", async () => {
    let sending = newChain(new Uint8Array(32));
    const sent = [];
    for (let i = 0; i < 3; i++) {
      const next = sendKey(sending);
      sending = next.chain;
      sent.push({ n: next.n, ...(await seal(next.messageKey, utf8(`m${i}`), utf8("context"))) });
    }
    let receiving = newChain(new Uint8Array(32));
    for (const i of [2, 0, 1]) {
      const next = receiveKey(receiving, sent[i].n);
      receiving = next.chain;
      expect(text(await open(next.messageKey, sent[i].iv, sent[i].ciphertext, utf8("context")))).toBe(`m${i}`);
    }
    expect(() => receiveKey(receiving, 1)).toThrow();
    expect(() => receiveKey(receiving, 10_000)).toThrow();
  });

  it("rejects a changed message or another conversation", async () => {
    const { messageKey } = sendKey(newChain(new Uint8Array(32)));
    const sealed = await seal(messageKey, utf8("hello"), utf8("here"));
    await expect(open(messageKey, sealed.iv, sealed.ciphertext, utf8("there"))).rejects.toThrow();
    const changed = fromBase64(sealed.ciphertext);
    changed[0] ^= 1;
    await expect(open(messageKey, sealed.iv, toBase64(changed), utf8("here"))).rejects.toThrow();
  });
});
