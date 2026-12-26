import { getCurrentUser } from '@/lib/auth';
import { markAllRead } from '@/lib/repo';
import { redirect } from 'next/navigation';

export async function POST() {
  const user = getCurrentUser();
  if (!user) return new Response('未登录', { status: 401 });
  await markAllRead(user.id);
  redirect('/notifications');
}
