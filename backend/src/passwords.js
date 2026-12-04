// Hashes passwords with a random salt so the database never stores the real password.
import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';

const scryptAsync = promisify(scrypt);
const options = { N: 2 ** 15, r: 8, p: 3, maxmem: 64 * 1024 * 1024 };

// Stored as "salt:hash", both in hex.
export async function hashPassword(password) {
  const salt = randomBytes(16);
  const hash = await scryptAsync(password, salt, 64, options);
  return `${salt.toString('hex')}:${hash.toString('hex')}`;
}

export async function verifyPassword(password, storedHash) {
  const [salt, hash] = storedHash.split(':');
  const attempt = await scryptAsync(password, Buffer.from(salt, 'hex'), 64, options);
  return timingSafeEqual(attempt, Buffer.from(hash, 'hex'));
}
