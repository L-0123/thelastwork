import { redirect } from 'next/navigation';
import { getCurrentUser, homeOf } from '@/lib/auth';

export default function HomePage() {
  const user = getCurrentUser();
  redirect(user ? homeOf(user.role) : '/login');
}
