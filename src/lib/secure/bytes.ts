export type Bytes = Uint8Array<ArrayBuffer>;

const encoder = new TextEncoder();
const decoder = new TextDecoder();

export const utf8 = (text: string): Bytes => new Uint8Array(encoder.encode(text));
export const text = (bytes: Uint8Array) => decoder.decode(bytes);
export const copy = (bytes: Uint8Array): Bytes => new Uint8Array(bytes);
export const random = (length: number): Bytes => crypto.getRandomValues(new Uint8Array(length));

export function concat(...parts: Uint8Array[]): Bytes {
  const out = new Uint8Array(parts.reduce((length, part) => length + part.length, 0));
  let offset = 0;
  for (const part of parts) {
    out.set(part, offset);
    offset += part.length;
  }
  return out;
}

export function toBase64(bytes: Uint8Array) {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary);
}

export const fromBase64 = (value: string): Bytes =>
  Uint8Array.from(atob(value), (character) => character.charCodeAt(0));

export function bigEndian(value: number, length: number): Bytes {
  const out = new Uint8Array(length);
  let rest = BigInt(value);
  for (let i = length - 1; i >= 0; i--) {
    out[i] = Number(rest & BigInt(255));
    rest >>= BigInt(8);
  }
  return out;
}
