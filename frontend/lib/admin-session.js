import { createHmac, timingSafeEqual } from 'node:crypto';

export const ADMIN_COOKIE = 'statuslab_admin';
const lifetimeSeconds = 60 * 60 * 12;

function sessionSecret() {
  return process.env.ADMIN_SESSION_SECRET || process.env.STATUSLAB_WRITE_TOKEN || process.env.ADMIN_PASSWORD || process.env.SECRET_KEY_BASE || (process.env.NODE_ENV !== 'production' ? 'admin' : '');
}

function signature(timestamp) {
  return createHmac('sha256', sessionSecret()).update(timestamp).digest('base64url');
}

export function verifyAdminPassword(password) {
  const expected = process.env.ADMIN_PASSWORD || process.env.STATUSLAB_WRITE_TOKEN || (process.env.NODE_ENV !== 'production' ? 'admin' : '');
  if (!expected || !password) return false;
  const a = Buffer.from(password);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

export function createAdminSession() {
  const timestamp = String(Date.now());
  return `${timestamp}.${signature(timestamp)}`;
}

export function isAdminSessionValid(value) {
  if (!sessionSecret() || typeof value !== 'string') return false;
  const [timestamp, supplied, extra] = value.split('.');
  if (!timestamp || !supplied || extra) return false;
  const age = Date.now() - Number(timestamp);
  if (!Number.isFinite(age) || age < 0 || age > lifetimeSeconds * 1000) return false;
  const expected = Buffer.from(signature(timestamp));
  const actual = Buffer.from(supplied);
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}

export { lifetimeSeconds };
