import Link from 'next/link';
import { notFound } from 'next/navigation';
import { StatusActions } from '@/components/status-actions';
import { Progress, StatCard, StatusBadge } from '@/components/ui';
import { requireRole } from '@/lib/auth';
import { readDb } from '@/lib/db';
import { fmtRange } from '@/lib/format';
import { getActivity, roster } from '@/lib/repo';

export default function ManageActivityPage({ params }: { params: { id: string } }) {
  const user = requireRole(['organizer', 'reviewer']);
  const activity = getActivity(params.id);
  if (!activity) notFound();

  const rows = roster(activity.id);
  const used = readDb().tickets.filter((t) => t.activityId === activity.id && t.status === 'used').length;

  return (
    <div className="page">
      <Link href="/console" className="text-sm text-slate-500 transition hover:text-slate-900">
        ← 返回工作台
      </Link>

      <div className="card-pad mt-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <StatusBadge status={activity.status} />
              <span className="tag">{activity.categoryName}</span>
            </div>
            <h1 className="mt-2 text-xl font-bold tracking-tight text-slate-900">{activity.title}</h1>
            <p className="mt-1 text-sm text-slate-500">
              {fmtRange(activity.startAt, activity.endAt)} · {activity.location}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <a className="btn-ghost" href={`/api/activities/${activity.id}/export`}>
              导出名单 CSV
            </a>
            <Link className="btn-ghost" href={`/activities/${activity.id}`}>
              查看前台页面
            </Link>
          </div>
        </div>

        <div className="mt-4">
          <StatusActions activityId={activity.id} status={activity.status} role={user.role} />
        </div>

        {activity.reviewNote ? (
          <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-xs text-red-600">
            审核意见：{activity.reviewNote}
          </p>
        ) : null}
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-4">
        <StatCard label="正式报名" value={`${activity.confirmed}/${activity.capacity}`} />
        <StatCard label="候补人数" value={activity.waitlist} />
        <StatCard label="已核销" value={used} />
        <StatCard
          label="出席率"
          value={`${activity.confirmed ? Math.round((used / activity.confirmed) * 100) : 0}%`}
        />
      </div>

      <div className="card-pad mt-4">
        <div className="mb-2 flex items-center justify-between text-sm">
          <span className="text-slate-500">名额使用情况</span>
          <span className="text-slate-700">
            {activity.confirmed} / {activity.capacity}
          </span>
        </div>
        <Progress value={activity.confirmed} max={activity.capacity} />
      </div>

      <div className="mt-6">
        <h2 className="mb-3 text-base font-semibold text-slate-900">报名名单（{rows.length}）</h2>
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px]">
              <thead className="border-b border-slate-100 bg-slate-50/60">
                <tr>
                  <th className="th">序号</th>
                  <th className="th">姓名</th>
                  <th className="th">学号</th>
                  <th className="th">班级</th>
                  <th className="th">状态</th>
                  <th className="th">票号</th>
                  <th className="th">核销码</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {rows.map((row, index) => (
                  <tr key={row.registration.id} className="hover:bg-slate-50/60">
                    <td className="td text-slate-400">{index + 1}</td>
                    <td className="td font-medium text-slate-800">{row.userName}</td>
                    <td className="td font-mono text-xs text-slate-500">{row.username}</td>
                    <td className="td text-xs text-slate-500">{row.dept}</td>
                    <td className="td text-xs">
                      {row.registration.status === 'waitlist' ? (
                        <span className="text-amber-600">候补</span>
                      ) : row.ticketStatus === 'used' ? (
                        <span className="text-slate-400">已核销</span>
                      ) : (
                        <span className="text-emerald-600">已确认</span>
                      )}
                    </td>
                    <td className="td font-mono text-xs text-slate-500">{row.ticketNo}</td>
                    <td className="td font-mono text-xs text-slate-700">{row.code}</td>
                  </tr>
                ))}
                {rows.length === 0 ? (
                  <tr>
                    <td className="td text-slate-400" colSpan={7}>
                      还没有人报名
                    </td>
                  </tr>
                ) : null}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
