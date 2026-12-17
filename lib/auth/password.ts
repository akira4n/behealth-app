import "server-only";
import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";

const KEY_LENGTH = 64;
const SALT_BYTES = 16;

function deriveKey(plain: string, saltHex: string): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scrypt(plain, saltHex, KEY_LENGTH, (err, derivedKey) => {
      if (err) {
        reject(err);
        return;
      }
      resolve(derivedKey);
    });
  });
}

export async function hashPassword(plain: string): Promise<string> {
  const saltHex = randomBytes(SALT_BYTES).toString("hex");
  const derived = await deriveKey(plain, saltHex);
  return `${saltHex}:${derived.toString("hex")}`;
}

export async function verifyPassword(
  plain: string,
  storedHash: string
): Promise<boolean> {
  const parts = storedHash.split(":");
  if (parts.length !== 2) return false;

  const [saltHex, expectedHex] = parts;
  if (!saltHex || !expectedHex) return false;

  try {
    const expectedBuf = Buffer.from(expectedHex, "hex");
    const derivedBuf = await deriveKey(plain, saltHex);
    if (expectedBuf.length !== derivedBuf.length) return false;
    return timingSafeEqual(expectedBuf, derivedBuf);
  } catch {
    return false;
  }
}
