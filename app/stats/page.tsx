import { BarList, StatCard } from '@/components/ui';
import { requireRole } from '@/lib/auth';
import { readDb } from '@/lib/db';
import { buildStats } from '@/lib/stats';

export default function StatsPage() {
  requireRole(['reviewer', 'organizer']);
  const stats = buildStats();
  const db = readDb();

  return (
    <div className="page">
      <h1 className="text-xl font-bold tracking-tight text-slate-900">数据看板</h1>
      <p className="mt-1 text-sm text-slate-500">
        所有指标由报名与核销明细实时聚合，不维护额外的汇总表
      </p>

      <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="活动总数" value={stats.activityTotal} hint={`${stats.publishedTotal} 场报名中`} />
        <StatCard label="报名总人次" value={stats.registrationTotal} hint={`候补 ${stats.waitlistTotal} 人`} />
        <StatCard label="票据发行" value={stats.ticketIssued} hint={`已核销 ${stats.ticketUsed} 张`} />
        <StatCard label="整体核销率" value={`${stats.checkinRate}%`} hint="已核销 / 已发行" />
      </div>

      <div className="mt-5 grid gap-4 lg:grid-cols-2">
        <div className="card-pad">
          <h2 className="mb-3 text-base font-semibold text-slate-900">分类报名分布</h2>
          <BarList data={stats.byCategory.map((c) => ({ label: c.name, value: c.value, color: c.color }))} />
        </div>
        <div className="card-pad">
          <h2 className="mb-3 text-base font-semibold text-slate-900">热门活动 TOP 5</h2>
          <BarList data={stats.topActivities.map((a) => ({ label: a.title, value: a.value }))} />
        </div>
      </div>

      <div className="card-pad mt-4">
        <h2 className="mb-3 text-base font-semibold text-slate-900">近 7 天报名趋势</h2>
        <div className="flex items-end gap-2 sm:gap-4">
          {stats.trend.map((point) => {
            const max = Math.max(...stats.trend.map((p) => p.value), 1);
            return (
              <div key={point.label} className="flex flex-1 flex-col items-center gap-1.5">
                <span className="text-xs text-slate-500">{point.value}</span>
                <div
                  className="w-full rounded-t-md bg-brand-500/80"
                  style={{ height: `${Math.max((point.value / max) * 120, 4)}px` }}
                />
                <span className="text-[11px] text-slate-400">{point.label}</span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="mt-6">
        <h2 className="mb-3 text-base font-semibold text-slate-900">各活动报名与到场对比</h2>
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px]">
              <thead className="border-b border-slate-100 bg-slate-50/60">
                <tr>
                  <th className="th">活动</th>
                  <th className="th">报名</th>
                  <th className="th">核销</th>
                  <th className="th">出席率</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {db.activities.map((activity) => {
                  const regs = db.registrations.filter(
                    (r) => r.activityId === activity.id && r.status === 'confirmed'
                  ).length;
                  const used = db.tickets.filter(
                    (t) => t.activityId === activity.id && t.status === 'used'
                  ).length;
                  return (
                    <tr key={activity.id}>
                      <td className="td">{activity.title}</td>
                      <td className="td">{regs}</td>
                      <td className="td">{used}</td>
                      <td className="td">{regs ? `${Math.round((used / regs) * 100)}%` : '—'}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
