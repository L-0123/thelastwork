import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { changeStatus } from '@/lib/repo';

export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  const user = getCurrentUser();
  if (!user) return NextResponse.json({ ok: false, message: '请先登录' }, { status: 401 });

  const body = await request.json().catch(() => null);
  const action = body?.action as 'submit' | 'publish' | 'reject' | 'finish' | 'withdraw';
  if (!action) return NextResponse.json({ ok: false, message: '缺少操作类型' }, { status: 400 });

  const result = await changeStatus(params.id, action, user, body?.note);
  return NextResponse.json(result, { status: result.ok ? 200 : 400 });
}
