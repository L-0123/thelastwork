import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { cancelRegistration } from '@/lib/repo';

export async function DELETE(_request: Request, { params }: { params: { id: string } }) {
  const user = getCurrentUser();
  if (!user) return NextResponse.json({ ok: false, message: '请先登录' }, { status: 401 });

  const result = await cancelRegistration(params.id, user.id);
  return NextResponse.json(result, { status: result.ok ? 200 : 400 });
}
