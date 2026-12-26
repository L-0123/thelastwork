import Link from 'next/link';
import { StatusActions } from '@/components/status-actions';
import { EmptyState, StatCard, StatusBadge } from '@/components/ui';
import { requireRole } from '@/lib/auth';
import { readDb } from '@/lib/db';
import { fmtDateTime, fmtRange } from '@/lib/format';
import { listPending } from '@/lib/repo';

export default function ReviewPage() {
  requireRole(['reviewer']);
  const pending = listPending();
  const db = readDb();
  const logs = db.auditLogs
    .filter((log) => log.action.startsWith('activity.'))
    .sort((a, b) => b.at.localeCompare(a.at))
    .slice(0, 8);

  return (
    <div className="page">
      <h1 className="text-xl font-bold tracking-tight text-slate-900">活动审核台</h1>
      <p className="mt-1 text-sm text-slate-500">审核主办方提交的活动，通过后自动开放报名</p>

      <div className="mt-5 grid gap-3 sm:grid-cols-3">
        <StatCard label="待审核" value={pending.length} hint="需要今天处理" />
        <StatCard
          label="进行中活动"
          value={db.activities.filter((a) => a.status === 'published').length}
        />
        <StatCard
          label="已结束活动"
          value={db.activities.filter((a) => a.status === 'finished').length}
        />
      </div>

      <div className="mt-6 space-y-4">
        {pending.length === 0 ? (
          <EmptyState title="没有待审核的活动" hint="主办方提交后会出现在这里" />
        ) : (
          pending.map((activity) => (
            <article key={activity.id} className="card-pad">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <StatusBadge status={activity.status} />
                    <span className="tag">{activity.categoryName}</span>
                  </div>
                  <h2 className="mt-2 text-base font-semibold text-slate-900">{activity.title}</h2>
                  <p className="mt-1 text-xs text-slate-500">{activity.summary}</p>
                  <dl className="mt-3 grid gap-2 text-xs text-slate-500 sm:grid-cols-2">
                    <div>主办方：{activity.organizerName}</div>
                    <div>人数上限：{activity.capacity}</div>
                    <div>活动时间：{fmtRange(activity.startAt, activity.endAt)}</div>
                    <div>地点：{activity.location}</div>
                    <div>提交时间：{fmtDateTime(activity.createdAt)}</div>
                  </dl>
                </div>
                <div className="w-full sm:w-56">
                  <StatusActions activityId={activity.id} status={activity.status} role="reviewer" />
                  <Link
                    href={`/activities/${activity.id}`}
                    className="mt-2 inline-block text-xs text-brand-600 hover:underline"
                  >
                    查看详情页 →
                  </Link>
                </div>
              </div>
            </article>
          ))
        )}
      </div>

      <div className="mt-8">
        <h2 className="mb-3 text-base font-semibold text-slate-900">最近操作记录</h2>
        <div className="card divide-y divide-slate-100">
          {logs.map((log) => {
            const actor = db.users.find((u) => u.id === log.actorId);
            return (
              <div key={log.id} className="flex items-center justify-between gap-4 px-4 py-3">
                <div className="min-w-0">
                  <p className="truncate text-sm text-slate-700">{log.detail}</p>
                  <p className="mt-0.5 text-xs text-slate-400">
                    {actor?.name ?? '系统'} · {log.action}
                  </p>
                </div>
                <span className="whitespace-nowrap text-xs text-slate-400">
                  {fmtDateTime(log.at)}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
