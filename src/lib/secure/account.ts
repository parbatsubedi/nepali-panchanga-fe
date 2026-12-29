/** Signing up and in. Keys are made here and only public halves are sent. */
import { createApi, ApiError } from "./api";
import { fromBase64, toBase64, utf8 } from "./bytes";
import { deviceRecordBytes, dhKeys, sign, signedBytes, signingKeys, type KeyPair } from "./protocol";
import type { Store } from "./store";
import type { Device, User } from "./types";

export type Account = {
  username: string;
  userId: string;
  deviceId: string;
  token: string;
  signing: KeyPair;
  dh: KeyPair;
  /** Only the device that created the account (or reset it) can approve others. */
  identity?: KeyPair;
};

type Result = { token?: string; user: User; device: Device };
export type Credential = { identifier: string; password: string } | { id_token: string };

const accountKey = (username: string) => `account:${username}`;
const aliasKey = (identifier: string) => `alias:${identifier.trim().toLowerCase()}`;

function newKeys(username: string, identity?: KeyPair) {
  const signing = signingKeys();
  const dh = dhKeys();
  const device = {
    name: "web",
    signing_key: toBase64(signing.publicKey),
    dh_key: toBase64(dh.publicKey),
    identity_signature: identity
      ? toBase64(sign(identity.secretKey, deviceRecordBytes(username, signing.publicKey, dh.publicKey)))
      : undefined,
  };
  return { signing, dh, device };
}

async function save(store: Store, result: Result, signing: KeyPair, dh: KeyPair, identity?: KeyPair, identifier?: string) {
  // Signing up by email returns no token: the keys are kept for the sign-in that follows.
  const account: Account = {
    username: result.user.username,
    userId: result.user.id,
    deviceId: result.device.id,
    token: result.token ?? "",
    signing,
    dh,
    identity,
  };
  const entries: [string, unknown][] = [
    [accountKey(account.username), account],
    [aliasKey(account.username), account.username],
  ];
  if (account.token) entries.push(["current", account.username]);
  if (identifier) entries.push([aliasKey(identifier), account.username]);
  if (result.user.phone) entries.push([aliasKey(result.user.phone), account.username]);
  await store.write(entries);
  return account;
}

export async function current(store: Store) {
  const username = await store.get<string>("current");
  return username ? store.get<Account>(accountKey(username)) : undefined;
}

export const startEmail = (base: string, phone: string, email: string) =>
  createApi(base).post<{ registration_id: string }>("/auth/email/start", { phone, email });

export const verifyEmail = (base: string, registration_id: string, email_code: string) =>
  createApi(base).post("/auth/email/verify", { registration_id, email_code });

type Names = { first_name: string; last_name: string };

/** The server makes the username; the first device is signed over it, so it is asked for first. */
async function register(store: Store, base: string, path: string, names: Names, body: object) {
  const { first_name, last_name } = names;
  const { username } = await createApi(base).post<{ username: string }>("/auth/username", { first_name, last_name });
  const identity = signingKeys();
  const keys = newKeys(username, identity);
  const result = await createApi(base).post<Result>(path, {
    ...body,
    first_name,
    last_name,
    username,
    identity_key: toBase64(identity.publicKey),
    device: keys.device,
  });
  return save(store, result, keys.signing, keys.dh, identity);
}

/** Makes the account without signing in; `signIn` comes next. */
export const registerEmail = (
  store: Store,
  base: string,
  form: Names & { registration_id: string; email_code: string; password: string },
) => register(store, base, "/auth/email/register", form, form);

export const registerGoogle = (store: Store, base: string, idToken: string, names: Names) =>
  register(store, base, "/auth/google/register", names, { id_token: idToken });

/** A browser seen before proves itself with its device key; a new one waits for approval. */
export async function signIn(store: Store, base: string, credential: Credential) {
  const api = createApi(base);
  const identifier = "identifier" in credential ? credential.identifier : undefined;
  const username = identifier ? await store.get<string>(aliasKey(identifier)) : await store.get<string>("current");
  const known = username ? await store.get<Account>(accountKey(username)) : undefined;
  if (known) {
    const { nonce } = await api.post<{ nonce: string }>("/auth/challenge", { device_id: known.deviceId });
    const signature = sign(known.signing.secretKey, signedBytes("login", utf8(known.deviceId), fromBase64(nonce)));
    try {
      const result = await api.post<Result>("/auth/login", {
        ...credential,
        device_id: known.deviceId,
        signature: toBase64(signature),
      });
      if (result.user.username === known.username) {
        return save(store, result, known.signing, known.dh, known.identity, identifier);
      }
    } catch (error) {
      // UNAUTHORIZED means this device was removed; anything else is the user's to see.
      if (!(error instanceof ApiError && error.code === "UNAUTHORIZED")) throw error;
    }
  }
  const keys = newKeys("");
  const result = await api.post<Result>("/auth/login", { ...credential, device: keys.device });
  return save(store, result, keys.signing, keys.dh, undefined, identifier);
}

/** For a lost device: a new identity, every other device removed. */
export async function resetIdentity(store: Store, base: string, credential: Credential & object, username: string) {
  username = username.trim().toLowerCase();
  const identity = signingKeys();
  const keys = newKeys(username, identity);
  const result = await createApi(base).post<Result>("/auth/reset-identity", {
    ...credential,
    identity_key: toBase64(identity.publicKey),
    device: keys.device,
  });
  return save(store, result, keys.signing, keys.dh, identity);
}

export async function signOut(store: Store, base: string, account: Account) {
  await createApi(base, account.token).post("/auth/logout").catch(() => {});
  await store.write([["current", undefined]]);
}
