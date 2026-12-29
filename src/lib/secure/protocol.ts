/**
 * The encryption the server never sees. Formats and limits are described in
 * ../../../../nepali-panchanga-be/docs/security/e2ee.md. Primitives come from the
 * noble libraries and WebCrypto; only their composition is written here.
 */
import { ed25519, x25519 } from "@noble/curves/ed25519.js";
import { hkdf } from "@noble/hashes/hkdf.js";
import { hmac } from "@noble/hashes/hmac.js";
import { sha256 } from "@noble/hashes/sha2.js";
import { ml_kem768 } from "@noble/post-quantum/ml-kem.js";
import { bigEndian, concat, copy, fromBase64, random, toBase64, utf8, type Bytes } from "./bytes";

export const SUITE = "pqxdh-x25519-mlkem768-v1";
/** How far ahead of the last received message a chain may jump. */
const MAX_SKIP = 500;

export type KeyPair = { secretKey: Bytes; publicKey: Bytes };

export const signingKeys = (): KeyPair => {
  const { secretKey, publicKey } = ed25519.keygen();
  return { secretKey: copy(secretKey), publicKey: copy(publicKey) };
};

export const dhKeys = (): KeyPair => {
  const { secretKey, publicKey } = x25519.keygen();
  return { secretKey: copy(secretKey), publicKey: copy(publicKey) };
};

export const kemKeys = (): KeyPair => {
  const { secretKey, publicKey } = ml_kem768.keygen();
  return { secretKey: copy(secretKey), publicKey: copy(publicKey) };
};

/** The same bytes the server builds: a label, then each field with its length. */
export function signedBytes(label: string, ...fields: Uint8Array[]): Bytes {
  return concat(utf8(`puja-e2ee-v1\0${label}\0`), ...fields.flatMap((field) => [bigEndian(field.length, 4), field]));
}

export const sign = (secretKey: Uint8Array, message: Uint8Array) => copy(ed25519.sign(message, secretKey));

export function verify(publicKey: Uint8Array, message: Uint8Array, signature: Uint8Array) {
  try {
    return ed25519.verify(signature, message, publicKey);
  } catch {
    return false;
  }
}

export const deviceRecordBytes = (username: string, signingKey: Uint8Array, dhKey: Uint8Array) =>
  signedBytes("device", utf8(username), signingKey, dhKey);

export type PrekeyClass = "signed" | "one-time";
export type PrekeyKind = "ec" | "kem";

export const prekeyBytes = (prekeyClass: PrekeyClass, kind: PrekeyKind, keyId: number, publicKey: Uint8Array) =>
  signedBytes("prekey", utf8(SUITE), utf8(prekeyClass), utf8(kind), bigEndian(keyId, 8), publicKey);

/** A short code two people compare to know no one swapped a key. */
export function safetyCode(...keys: Uint8Array[]) {
  const digest = sha256(concat(...keys));
  const groups: string[] = [];
  for (let i = 0; i < 12; i += 2) groups.push(String((digest[i] * 256 + digest[i + 1]) % 100000).padStart(5, "0"));
  return groups.join(" ");
}

/* ---------- Session setup (PQXDH style) ---------- */

export type Prekey = { key_id: number; public_key: string; signature?: string };

export type Bundle = {
  device_id: string;
  signing_key: string;
  dh_key: string;
  identity_signature: string;
  signed_ec: Prekey | null;
  kem: Prekey | null;
  kem_is_last_resort: boolean;
  one_time_ec?: Prekey;
};

/** Travels with every message of a session, so the receiver can build it from any one. */
export type SessionHeader = {
  ephemeral: string;
  kem_ciphertext: string;
  signed_ec_id: number;
  kem_id: number;
  kem_last_resort: boolean;
  one_time_ec_id?: number;
};

export type Parties = { senderDeviceId: string; recipientDeviceId: string };

function rootKey(parties: Parties, senderDhKey: Uint8Array, recipientDhKey: Uint8Array, secrets: Uint8Array[]) {
  const info = signedBytes(
    "session",
    utf8(SUITE),
    utf8(parties.senderDeviceId),
    utf8(parties.recipientDeviceId),
    senderDhKey,
    recipientDhKey,
  );
  return copy(hkdf(sha256, concat(...secrets), new Uint8Array(32), info, 32));
}

/** The sender's side. Refuses a bundle whose signatures do not reach the identity key. */
export function startSession(
  parties: Parties,
  senderDh: KeyPair,
  bundle: Bundle,
  identityKey: Uint8Array,
  username: string,
) {
  const signingKey = fromBase64(bundle.signing_key);
  const recipientDhKey = fromBase64(bundle.dh_key);
  if (!verify(identityKey, deviceRecordBytes(username, signingKey, recipientDhKey), fromBase64(bundle.identity_signature))) {
    throw new Error("The device is not signed by its owner");
  }
  if (!bundle.signed_ec?.signature || !bundle.kem?.signature) throw new Error("The device has no prekeys");
  const signedEc = fromBase64(bundle.signed_ec.public_key);
  const kemKey = fromBase64(bundle.kem.public_key);
  const kemClass = bundle.kem_is_last_resort ? "signed" : "one-time";
  if (
    !verify(signingKey, prekeyBytes("signed", "ec", bundle.signed_ec.key_id, signedEc), fromBase64(bundle.signed_ec.signature)) ||
    !verify(signingKey, prekeyBytes(kemClass, "kem", bundle.kem.key_id, kemKey), fromBase64(bundle.kem.signature))
  ) {
    throw new Error("A prekey signature is wrong");
  }
  const ephemeral = dhKeys();
  const { cipherText, sharedSecret } = ml_kem768.encapsulate(kemKey);
  const secrets = [
    x25519.getSharedSecret(senderDh.secretKey, signedEc),
    x25519.getSharedSecret(ephemeral.secretKey, recipientDhKey),
    x25519.getSharedSecret(ephemeral.secretKey, signedEc),
  ];
  if (bundle.one_time_ec) {
    secrets.push(x25519.getSharedSecret(ephemeral.secretKey, fromBase64(bundle.one_time_ec.public_key)));
  }
  secrets.push(sharedSecret);
  const header: SessionHeader = {
    ephemeral: toBase64(ephemeral.publicKey),
    kem_ciphertext: toBase64(cipherText),
    signed_ec_id: bundle.signed_ec.key_id,
    kem_id: bundle.kem.key_id,
    kem_last_resort: bundle.kem_is_last_resort,
    one_time_ec_id: bundle.one_time_ec?.key_id,
  };
  return { rootKey: rootKey(parties, senderDh.publicKey, recipientDhKey, secrets), header };
}

export type RecipientKeys = {
  dh: KeyPair;
  signedEc: KeyPair;
  kem: KeyPair;
  oneTimeEc?: KeyPair;
};

/** The receiver's side. senderDhKey must come from a verified device record. */
export function acceptSession(parties: Parties, header: SessionHeader, senderDhKey: Uint8Array, mine: RecipientKeys) {
  const ephemeral = fromBase64(header.ephemeral);
  const secrets = [
    x25519.getSharedSecret(mine.signedEc.secretKey, senderDhKey),
    x25519.getSharedSecret(mine.dh.secretKey, ephemeral),
    x25519.getSharedSecret(mine.signedEc.secretKey, ephemeral),
  ];
  if (header.one_time_ec_id !== undefined) {
    if (!mine.oneTimeEc) throw new Error("The one-time key is gone");
    secrets.push(x25519.getSharedSecret(mine.oneTimeEc.secretKey, ephemeral));
  }
  secrets.push(ml_kem768.decapsulate(fromBase64(header.kem_ciphertext), mine.kem.secretKey));
  return rootKey(parties, senderDhKey, mine.dh.publicKey, secrets);
}

/* ---------- Chains: one new key per message, old ones forgotten ---------- */

export type Chain = { chainKey: Bytes; next: number; skipped: Record<number, Bytes> };

export const newChain = (chainKey: Bytes, next = 0): Chain => ({ chainKey, next, skipped: {} });

const step = (chainKey: Bytes) => ({
  messageKey: copy(hmac(sha256, chainKey, Uint8Array.of(1))),
  chainKey: copy(hmac(sha256, chainKey, Uint8Array.of(2))),
});

export function sendKey(chain: Chain) {
  const { messageKey, chainKey } = step(chain.chainKey);
  return { messageKey, n: chain.next, chain: { ...chain, chainKey, next: chain.next + 1 } };
}

/** Returns the key of message n once; a replay finds nothing. */
export function receiveKey(chain: Chain, n: number) {
  const skipped = { ...chain.skipped };
  if (n < chain.next) {
    const messageKey = skipped[n];
    if (!messageKey) throw new Error("This message was already read");
    delete skipped[n];
    return { messageKey, chain: { ...chain, skipped } };
  }
  if (n - chain.next > MAX_SKIP) throw new Error("Too many messages are missing");
  let { chainKey } = chain;
  for (let i = chain.next; i < n; i++) {
    const stepped = step(chainKey);
    skipped[i] = stepped.messageKey;
    chainKey = stepped.chainKey;
  }
  const last = step(chainKey);
  return { messageKey: last.messageKey, chain: { chainKey: last.chainKey, next: n + 1, skipped } };
}

/* ---------- AES-256-GCM ---------- */

const aesKey = (key: Bytes) => crypto.subtle.importKey("raw", key, "AES-GCM", false, ["encrypt", "decrypt"]);

export async function seal(key: Bytes, plain: Bytes, context: Bytes) {
  const iv = random(12);
  const sealed = await crypto.subtle.encrypt({ name: "AES-GCM", iv, additionalData: context }, await aesKey(key), plain);
  return { iv: toBase64(iv), ciphertext: toBase64(new Uint8Array(sealed)) };
}

export async function open(key: Bytes, iv: string, ciphertext: string, context: Bytes): Promise<Bytes> {
  const plain = await crypto.subtle.decrypt(
    { name: "AES-GCM", iv: fromBase64(iv), additionalData: context },
    await aesKey(key),
    fromBase64(ciphertext),
  );
  return new Uint8Array(plain);
}
