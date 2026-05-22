import { keccak256 } from "viem";

export interface EncryptionResult {
  /** Raw 32-byte key as hex (0x-prefixed) */
  key: `0x${string}`;
  /** keccak256 hash of the key */
  keyHash: `0x${string}`;
  /** AES-GCM ciphertext with 16-byte auth tag appended */
  ciphertext: Uint8Array;
  /** 12-byte AES-GCM initialization vector */
  iv: Uint8Array;
}

/**
 * Encrypt a plaintext message using AES-256-GCM via the Web Crypto API.
 * Generates a random 256-bit key and 96-bit IV.
 */
export async function encryptMessage(
  plaintext: string,
): Promise<EncryptionResult> {
  const encoder = new TextEncoder();
  const data = encoder.encode(plaintext);

  // Generate random 32-byte key and 12-byte IV
  const rawKey = crypto.getRandomValues(new Uint8Array(32));
  const iv = crypto.getRandomValues(new Uint8Array(12));

  // Import key for AES-GCM
  const cryptoKey = await crypto.subtle.importKey(
    "raw",
    rawKey,
    { name: "AES-GCM" },
    false,
    ["encrypt"],
  );

  // Encrypt — output includes 16-byte auth tag appended automatically
  const ciphertextBuffer = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv },
    cryptoKey,
    data,
  );

  // Convert raw key to 0x-prefixed hex
  const keyHex = `0x${Array.from(rawKey).map((b) => b.toString(16).padStart(2, "0")).join("")}` as `0x${string}`;

  // Compute keccak256 hash of the key (for on-chain storage)
  const keyHash = keccak256(keyHex);

  return {
    key: keyHex,
    keyHash,
    ciphertext: new Uint8Array(ciphertextBuffer),
    iv,
  };
}

/**
 * Decrypt an AES-256-GCM ciphertext using the provided key and IV.
 * Returns the original plaintext string.
 */
export async function decryptMessage(
  ciphertext: Uint8Array,
  iv: Uint8Array,
  keyHex: `0x${string}`,
): Promise<string> {
  // Convert hex key back to bytes
  const rawKey = new Uint8Array(
    keyHex
      .slice(2)
      .match(/.{2}/g)!
      .map((byte) => parseInt(byte, 16)),
  );

  const cryptoKey = await crypto.subtle.importKey(
    "raw",
    rawKey,
    { name: "AES-GCM" },
    false,
    ["decrypt"],
  );

  const decryptedBuffer = await crypto.subtle.decrypt(
    { name: "AES-GCM", iv: iv.buffer as ArrayBuffer },
    cryptoKey,
    ciphertext.buffer as ArrayBuffer,
  );

  return new TextDecoder().decode(decryptedBuffer);
}

/**
 * Convert a bytes12 hex string from the contract to a 12-byte Uint8Array.
 */
export function hexToIv(hex: string): Uint8Array {
  const clean = hex.startsWith("0x") ? hex.slice(2) : hex;
  // bytes12 is 24 hex chars, but may be zero-padded to 64 chars from ABI decoding
  const trimmed = clean.slice(0, 24);
  return new Uint8Array(
    trimmed.match(/.{2}/g)!.map((byte) => parseInt(byte, 16)),
  );
}

/**
 * Convert a hex string (0x-prefixed) to a Uint8Array.
 */
export function hexToBytes(hex: string): Uint8Array {
  const clean = hex.startsWith("0x") ? hex.slice(2) : hex;
  return new Uint8Array(
    clean.match(/.{2}/g)!.map((byte) => parseInt(byte, 16)),
  );
}

/**
 * Convert a Uint8Array to a 0x-prefixed hex string.
 */
export function bytesToHex(bytes: Uint8Array): `0x${string}` {
  return `0x${Array.from(bytes).map((b) => b.toString(16).padStart(2, "0")).join("")}`;
}
