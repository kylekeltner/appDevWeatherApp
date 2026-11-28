// Stores salted scrypt hashes and compares derived keys in constant time.
import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';

const deriveKey = promisify(scrypt);
const options = { N: 2 ** 15, r: 8, p: 3, maxmem: 64 * 1024 * 1024 };
const keyLength = 64;

export async function hashPassword(password) {
  const salt = randomBytes(16);
  const key = await deriveKey(password, salt, keyLength, options);
  return `${salt.toString('hex')}:${key.toString('hex')}`;
}

export async function verifyPassword(password, storedHash) {
  if (typeof storedHash !== 'string' || !/^[0-9a-f]{32}:[0-9a-f]{128}$/u.test(storedHash)) {
    return false;
  }

  const [salt, hash] = storedHash.split(':');
  const actual = await deriveKey(password, Buffer.from(salt, 'hex'), keyLength, options);
  return timingSafeEqual(actual, Buffer.from(hash, 'hex'));
}
