import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { createActivity, listActivities } from '@/lib/repo';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const data = listActivities({
    categoryId: searchParams.get('categoryId') ?? undefined,
    keyword: searchParams.get('keyword') ?? undefined
  });
  return NextResponse.json({ ok: true, data });
}

export async function POST(request: Request) {
  const user = getCurrentUser();
  if (!user) return NextResponse.json({ ok: false, message: '请先登录' }, { status: 401 });
  if (user.role !== 'organizer')
    return NextResponse.json({ ok: false, message: '只有主办方可以创建活动' }, { status: 403 });

  const body = await request.json().catch(() => null);
  if (!body) return NextResponse.json({ ok: false, message: '请求格式不正确' }, { status: 400 });

  const title = String(body.title ?? '').trim();
  const location = String(body.location ?? '').trim();
  const capacity = Number(body.capacity);
  const startAt = String(body.startAt ?? '');
  const endAt = String(body.endAt ?? '');
  const signupEndAt = String(body.signupEndAt ?? '');

  if (title.length < 4) return NextResponse.json({ ok: false, message: '活动名称至少 4 个字' }, { status: 400 });
  if (!location) return NextResponse.json({ ok: false, message: '请填写活动地点' }, { status: 400 });
  if (!Number.isFinite(capacity) || capacity < 1 || capacity > 2000)
    return NextResponse.json({ ok: false, message: '人数上限需在 1 - 2000 之间' }, { status: 400 });
  if (!startAt || !endAt || !signupEndAt)
    return NextResponse.json({ ok: false, message: '请完整填写时间' }, { status: 400 });
  if (new Date(endAt) <= new Date(startAt))
    return NextResponse.json({ ok: false, message: '结束时间必须晚于开始时间' }, { status: 400 });
  if (new Date(signupEndAt) > new Date(startAt))
    return NextResponse.json({ ok: false, message: '报名截止时间不能晚于活动开始时间' }, { status: 400 });

  const result = await createActivity({
    title,
    categoryId: String(body.categoryId ?? 'c_club'),
    summary: String(body.summary ?? '').slice(0, 120),
    description: String(body.description ?? '').slice(0, 2000),
    location,
    startAt: new Date(startAt).toISOString(),
    endAt: new Date(endAt).toISOString(),
    signupEndAt: new Date(signupEndAt).toISOString(),
    capacity: Math.floor(capacity),
    tags: String(body.tags ?? '')
      .split(/[,，\s]+/)
      .filter(Boolean)
      .slice(0, 5),
    organizerId: user.id
  });

  return NextResponse.json(result);
}
