import Link from 'next/link';
import { StatCard, StatusBadge, EmptyState } from '@/components/ui';
import { requireRole } from '@/lib/auth';
import { readDb } from '@/lib/db';
import { fmtRange } from '@/lib/format';
import { listByOrganizer } from '@/lib/repo';

export default function ConsolePage() {
  const user = requireRole(['organizer']);
  const activities = listByOrganizer(user.id);
  const db = readDb();

  const totalRegs = activities.reduce((sum, a) => sum + a.confirmed, 0);
  const totalUsed = activities.reduce(
    (sum, a) =>
      sum +
      db.tickets.filter((t) => t.activityId === a.id && t.status === 'used').length,
    0
  );
  const pending = activities.filter((a) => a.status === 'pending').length;

  return (
    <div className="page">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900">主办方工作台</h1>
          <p className="mt-1 text-sm text-slate-500">
            {user.name} · {user.dept}
          </p>
        </div>
        <Link href="/console/new" className="btn-primary">
          + 发布新活动
        </Link>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="我发布的活动" value={activities.length} hint={`${pending} 场待审核`} />
        <StatCard label="累计报名人数" value={totalRegs} hint="不含候补" />
        <StatCard label="已核销票据" value={totalUsed} hint="现场入场记录" />
        <StatCard
          label="平均出席率"
          value={`${totalRegs ? Math.round((totalUsed / totalRegs) * 100) : 0}%`}
          hint="核销数 / 报名数"
        />
      </div>

      <div className="mt-6">
        <h2 className="mb-3 text-base font-semibold text-slate-900">我的活动</h2>
        {activities.length === 0 ? (
          <EmptyState title="还没有发布活动" hint="点击右上角发布第一场活动" />
        ) : (
          <div className="card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px]">
                <thead className="border-b border-slate-100 bg-slate-50/60">
                  <tr>
                    <th className="th">活动</th>
                    <th className="th">状态</th>
                    <th className="th">时间</th>
                    <th className="th">报名 / 上限</th>
                    <th className="th">候补</th>
                    <th className="th"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {activities.map((activity) => (
                    <tr key={activity.id} className="hover:bg-slate-50/60">
                      <td className="td">
                        <p className="font-medium text-slate-900">{activity.title}</p>
                        <p className="text-xs text-slate-400">
                          {activity.categoryName} · {activity.location}
                        </p>
                      </td>
                      <td className="td">
                        <StatusBadge status={activity.status} />
                      </td>
                      <td className="td whitespace-nowrap text-xs text-slate-500">
                        {fmtRange(activity.startAt, activity.endAt)}
                      </td>
                      <td className="td">
                        {activity.confirmed} / {activity.capacity}
                      </td>
                      <td className="td">{activity.waitlist}</td>
                      <td className="td text-right">
                        <Link
                          href={`/console/activities/${activity.id}`}
                          className="text-sm text-brand-600 hover:underline"
                        >
                          管理
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
