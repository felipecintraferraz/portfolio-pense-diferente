import { randomBytes, scrypt as scryptCallback, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';

const scrypt = promisify(scryptCallback);
const options = { N: 32768, r: 8, p: 1, maxmem: 64 * 1024 * 1024 };
const pattern = /^scrypt\$32768\$8\$1\$([a-f0-9]{32})\$([a-f0-9]{128})$/;

export function validPasswordHash(value) {
  return typeof value === 'string' && pattern.test(value);
}

export async function hashDashboardPassword(password) {
  if (typeof password !== 'string' || password.length < 16 || Buffer.byteLength(password) > 512 || /[\r\n\0]/.test(password)) {
    throw new Error('Use uma senha entre 16 e 512 bytes, sem quebras de linha.');
  }
  const salt = randomBytes(16).toString('hex');
  const key = await scrypt(password, Buffer.from(salt, 'hex'), 64, options);
  return `scrypt$32768$8$1$${salt}$${key.toString('hex')}`;
}

export async function verifyDashboardPassword(password, encoded) {
  const match = typeof encoded === 'string' && encoded.match(pattern);
  if (!match || typeof password !== 'string' || Buffer.byteLength(password) > 512) return false;
  const key = await scrypt(password, Buffer.from(match[1], 'hex'), 64, options);
  return timingSafeEqual(key, Buffer.from(match[2], 'hex'));
}
