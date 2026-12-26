import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { checkin } from '@/lib/repo';

export async function POST(request: Request) {
  const user = getCurrentUser();
  if (!user) return NextResponse.json({ ok: false, message: '请先登录' }, { status: 401 });
  if (user.role !== 'checker' && user.role !== 'reviewer')
    return NextResponse.json({ ok: false, message: '当前账号没有核销权限' }, { status: 403 });

  const body = await request.json().catch(() => null);
  const code = String(body?.code ?? '').trim();
  if (!code) return NextResponse.json({ ok: false, message: '请输入核销码' }, { status: 400 });

  const result = await checkin(code, user);
  return NextResponse.json(result, { status: result.ok ? 200 : 400 });
}
