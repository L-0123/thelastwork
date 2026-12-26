import { CheckinForm } from '@/components/checkin-form';
import { StatCard } from '@/components/ui';
import { requireRole } from '@/lib/auth';
import { readDb } from '@/lib/db';
import { fmtDateTime } from '@/lib/format';
import { recentCheckins } from '@/lib/repo';

export default function CheckinPage() {
  requireRole(['checker', 'reviewer']);
  const logs = recentCheckins(12);
  const db = readDb();
  const today = new Date().toISOString().slice(0, 10);
  const todayOk = db.checkinLogs.filter((log) => log.at.slice(0, 10) === today && log.result === 'ok').length;
  const todayDup = db.checkinLogs.filter(
    (log) => log.at.slice(0, 10) === today && log.result !== 'ok'
  ).length;

  return (
    <div className="page max-w-4xl">
      <h1 className="text-xl font-bold tracking-tight text-slate-900">现场核销台</h1>
      <p className="mt-1 text-sm text-slate-500">
        输入学生出示的 6 位核销码或完整票号，系统会校验票据是否有效、是否已被核销
      </p>

      <div className="mt-5 grid gap-3 sm:grid-cols-3">
        <StatCard label="今日核销成功" value={todayOk} />
        <StatCard label="今日异常（重复/无效）" value={todayDup} hint="会自动写入核销流水" />
        <StatCard label="累计核销" value={db.checkinLogs.filter((l) => l.result === 'ok').length} />
      </div>

      <div className="card-pad mt-5">
        <CheckinForm />
      </div>

      <div className="mt-6">
        <h2 className="mb-3 text-base font-semibold text-slate-900">最近核销流水</h2>
        <div className="card divide-y divide-slate-100">
          {logs.length === 0 ? (
            <p className="px-4 py-8 text-center text-sm text-slate-400">暂无核销记录</p>
          ) : (
            logs.map((log) => (
              <div key={log.id} className="flex items-center justify-between gap-4 px-4 py-3">
                <div className="min-w-0">
                  <p className="truncate text-sm text-slate-700">
                    <span
                      className={
                        log.result === 'ok'
                          ? 'mr-2 rounded bg-emerald-50 px-1.5 py-0.5 text-xs text-emerald-700'
                          : 'mr-2 rounded bg-red-50 px-1.5 py-0.5 text-xs text-red-600'
                      }
                    >
                      {log.result === 'ok' ? '成功' : log.result === 'duplicate' ? '重复' : '无效'}
                    </span>
                    {log.activityTitle}
                  </p>
                  <p className="mt-0.5 font-mono text-xs text-slate-400">
                    {log.ticketNo} · {log.operatorName}
                  </p>
                </div>
                <span className="whitespace-nowrap text-xs text-slate-400">{fmtDateTime(log.at)}</span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
