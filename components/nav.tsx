import Link from 'next/link';
import { getCurrentUser } from '@/lib/auth';
import { myNotifications } from '@/lib/repo';
import { ROLE_LABEL } from '@/lib/types';
import { LogoutButton } from './logout-button';

const LINKS: Record<string, { href: string; label: string }[]> = {
  student: [
    { href: '/activities', label: '活动广场' },
    { href: '/tickets', label: '我的票' }
  ],
  organizer: [
    { href: '/console', label: '我的活动' },
    { href: '/console/new', label: '发布活动' },
    { href: '/activities', label: '活动广场' }
  ],
  reviewer: [
    { href: '/review', label: '审核台' },
    { href: '/stats', label: '数据看板' },
    { href: '/activities', label: '活动广场' }
  ],
  checker: [
    { href: '/checkin', label: '核销台' },
    { href: '/activities', label: '活动广场' }
  ]
};

export function Nav() {
  const user = getCurrentUser();
  if (!user) return null;
  const unread = myNotifications(user.id).filter((n) => !n.read).length;

  return (
    <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/90 backdrop-blur">
      <div className="mx-auto flex h-14 w-full max-w-6xl items-center gap-4 px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand-500 text-xs font-bold text-white">
            CT
          </span>
          <span className="text-sm font-semibold tracking-tight text-slate-900">校园活动票务</span>
        </Link>

        <nav className="hidden items-center gap-1 sm:flex">
          {LINKS[user.role].map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="rounded-lg px-2.5 py-1.5 text-sm text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-3">
          <Link
            href="/notifications"
            className="relative rounded-lg px-2 py-1 text-sm text-slate-600 transition hover:bg-slate-100"
          >
            通知
            {unread > 0 ? (
              <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-semibold text-white">
                {unread}
              </span>
            ) : null}
          </Link>
          <div className="hidden text-right sm:block">
            <p className="text-sm font-medium leading-tight text-slate-800">{user.name}</p>
            <p className="text-[11px] leading-tight text-slate-400">
              {ROLE_LABEL[user.role]} · {user.dept}
            </p>
          </div>
          <LogoutButton />
        </div>
      </div>
      <nav className="flex items-center gap-1 overflow-x-auto border-t border-slate-100 px-4 py-1.5 sm:hidden">
        {LINKS[user.role].map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className="whitespace-nowrap rounded-lg px-2 py-1 text-sm text-slate-600"
          >
            {link.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
