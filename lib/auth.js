import crypto from 'node:crypto';
import { promisify } from 'node:util';

const scryptAsync = promisify(crypto.scrypt);
const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000;
const COOKIE_NAME = 'pd_session';

export async function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = await scryptAsync(password, salt, 64);
  return `${salt}:${Buffer.from(derived).toString('hex')}`;
}

export async function verifyPassword(password, stored) {
  if (typeof password !== 'string' || typeof stored !== 'string') return false;
  const parts = stored.split(':');
  if (parts.length !== 2) return false;
  const [salt, expectedHex] = parts;
  if (!salt || !expectedHex || expectedHex.length !== 128) return false;
  const derived = await scryptAsync(password, salt, 64);
  const expected = Buffer.from(expectedHex, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(Buffer.from(derived), expected);
}

function hmacSign(data, secret) {
  return crypto.createHmac('sha256', secret).update(data).digest('base64url');
}

export function signSession({ uid, email }, secret) {
  if (!secret || secret.length < 16) {
    throw new Error('SESSION_SECRET is not configured');
  }
  const payload = Buffer.from(
    JSON.stringify({ uid, email, exp: Date.now() + SESSION_TTL_MS }),
    'utf8',
  ).toString('base64url');
  const sig = hmacSign(payload, secret);
  return `${payload}.${sig}`;
}

export function verifySession(token, secret) {
  if (typeof token !== 'string' || !secret || secret.length < 16) return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  if (!payload || !sig) return null;
  const expected = hmacSign(payload, secret);
  const a = Buffer.from(sig, 'utf8');
  const b = Buffer.from(expected, 'utf8');
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    if (!parsed || typeof parsed.uid !== 'string' || typeof parsed.email !== 'string') return null;
    if (typeof parsed.exp !== 'number' || parsed.exp <= Date.now()) return null;
    return { uid: parsed.uid, email: parsed.email };
  } catch {
    return null;
  }
}

export function parseCookies(header) {
  const out = {};
  if (!header) return out;
  for (const part of header.split(';')) {
    const idx = part.indexOf('=');
    if (idx <= 0) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (key) out[key] = decodeURIComponent(val);
  }
  return out;
}

export function sessionCookie(token, isSecure) {
  return `${COOKIE_NAME}=${encodeURIComponent(token)}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${Math.floor(SESSION_TTL_MS / 1000)}${isSecure ? '; Secure' : ''}`;
}

export function clearSessionCookie(isSecure) {
  return `${COOKIE_NAME}=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0${isSecure ? '; Secure' : ''}`;
}

export function safeReturnTo(raw, fallback = '/account') {
  if (typeof raw !== 'string') return fallback;
  const trimmed = raw.trim();
  if (!/^\/(?!\/)/.test(trimmed)) return fallback;
  if (trimmed.startsWith('/api/')) return fallback;
  return trimmed;
}

export { COOKIE_NAME };
