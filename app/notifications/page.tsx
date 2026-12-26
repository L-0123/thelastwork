import { ReadAllButton } from '@/components/read-all-button';
import { EmptyState } from '@/components/ui';
import { requireUser } from '@/lib/auth';
import { fmtDateTime } from '@/lib/format';
import { myNotifications } from '@/lib/repo';

export default function NotificationsPage() {
  const user = requireUser();
  const items = myNotifications(user.id);

  return (
    <div className="page max-w-3xl">
      <div className="flex items-end justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900">通知</h1>
          <p className="mt-1 text-sm text-slate-500">报名、候补、审核结果都会在这里提醒</p>
        </div>
        {items.length > 0 ? <ReadAllButton /> : null}
      </div>

      <div className="mt-5 space-y-3">
        {items.length === 0 ? (
          <EmptyState title="暂时没有通知" />
        ) : (
          items.map((item) => (
            <article
              key={item.id}
              className={`card-pad ${item.read ? '' : 'border-brand-100 bg-brand-50/40'}`}
            >
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-sm font-semibold text-slate-900">
                  {item.title}
                  {item.read ? null : (
                    <span className="ml-2 rounded bg-brand-500 px-1.5 py-0.5 text-[10px] text-white">
                      未读
                    </span>
                  )}
                </h2>
                <span className="whitespace-nowrap text-xs text-slate-400">{fmtDateTime(item.at)}</span>
              </div>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{item.body}</p>
            </article>
          ))
        )}
      </div>
    </div>
  );
}
