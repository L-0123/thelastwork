import { NextResponse } from 'next/server';
import { createToken, homeOf, SESSION_COOKIE, verifyPassword } from '@/lib/auth';
import { readDb } from '@/lib/db';

export async function POST(request: Request) {
  let body: { username?: string; password?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, message: '请求格式不正确' }, { status: 400 });
  }

  const username = String(body.username ?? '').trim();
  const password = String(body.password ?? '');
  if (!username || !password) {
    return NextResponse.json({ ok: false, message: '请输入账号和密码' }, { status: 400 });
  }

  const user = readDb().users.find((u) => u.username === username);
  if (!user || !verifyPassword(password, user)) {
    return NextResponse.json({ ok: false, message: '账号或密码错误' }, { status: 401 });
  }

  const response = NextResponse.json({
    ok: true,
    redirect: homeOf(user.role),
    name: user.name,
    role: user.role
  });
  response.cookies.set(SESSION_COOKIE, createToken(user), {
    httpOnly: true,
    path: '/',
    sameSite: 'lax',
    secure: Boolean(process.env.VERCEL), // 线上强制 HTTPS 才带 Secure，本地 http 调试不受影响
    maxAge: 60 * 60 * 8
  });
  return response;
}
