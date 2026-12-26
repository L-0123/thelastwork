import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { register } from '@/lib/repo';

export async function POST(_request: Request, { params }: { params: { id: string } }) {
  const user = getCurrentUser();
  if (!user) return NextResponse.json({ ok: false, message: '请先登录' }, { status: 401 });
  if (user.role !== 'student')
    return NextResponse.json({ ok: false, message: '请使用学生账号报名' }, { status: 403 });

  const result = await register(params.id, user.id);
  return NextResponse.json(result, { status: result.ok ? 200 : 400 });
}
