import crypto from 'node:crypto';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { readDb } from './db';
import type { Role, User } from './types';

/**
 * 会话与口令工具。
 * 口令用 scrypt 加盐散列，会话用 HMAC-SHA256 签名后写入 HttpOnly Cookie，
 * 服务端不保存会话表，避免引入额外存储。
 */
export const SESSION_COOKIE = 'ct_session';

function secret(): string {
  return process.env.SESSION_SECRET || 'campus-ticket-dev-secret';
}

export function newSalt(): string {
  return crypto.randomBytes(8).toString('hex');
}

export function hashPassword(password: string, salt: string): string {
  return crypto.scryptSync(password, salt, 32).toString('hex');
}

export function verifyPassword(password: string, user: User): boolean {
  const input = hashPassword(password, user.salt);
  const a = Buffer.from(input, 'hex');
  const b = Buffer.from(user.passwordHash, 'hex');
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

function sign(payload: string): string {
  return crypto.createHmac('sha256', secret()).update(payload).digest('base64url');
}

export function createToken(user: Pick<User, 'id' | 'role'>): string {
  const body = Buffer.from(
    JSON.stringify({ uid: user.id, role: user.role, iat: Date.now() })
  ).toString('base64url');
  return `${body}.${sign(body)}`;
}

export function readToken(token?: string | null): { uid: string; role: Role } | null {
  if (!token) return null;
  const [body, mac] = token.split('.');
  if (!body || !mac) return null;
  const expected = sign(body);
  if (expected.length !== mac.length) return null;
  if (!crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(mac))) return null;
  try {
    const parsed = JSON.parse(Buffer.from(body, 'base64url').toString('utf8'));
    return { uid: parsed.uid, role: parsed.role };
  } catch {
    return null;
  }
}

/** 读取当前登录用户；页面与接口共用。 */
export function getCurrentUser(): User | null {
  const session = readToken(cookies().get(SESSION_COOKIE)?.value);
  if (!session) return null;
  const user = readDb().users.find((u) => u.id === session.uid);
  return user ?? null;
}

/** 页面守卫：未登录跳转登录页。 */
export function requireUser(): User {
  const user = getCurrentUser();
  if (!user) redirect('/login');
  return user;
}

/** 角色守卫：越权访问回到本角色首页。 */
export function requireRole(roles: Role[]): User {
  const user = requireUser();
  if (!roles.includes(user.role)) redirect(homeOf(user.role));
  return user;
}

export function homeOf(role: Role): string {
  switch (role) {
    case 'organizer':
      return '/console';
    case 'reviewer':
      return '/review';
    case 'checker':
      return '/checkin';
    default:
      return '/activities';
  }
}
