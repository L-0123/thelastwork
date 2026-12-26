import Link from 'next/link';
import QRCode from 'qrcode';
import { Badge, EmptyState } from '@/components/ui';
import { requireUser } from '@/lib/auth';
import { fmtRange } from '@/lib/format';
import { myRegistrations } from '@/lib/repo';

export default async function TicketsPage() {
  const user = requireUser();
  const rows = myRegistrations(user.id);

  const items = await Promise.all(
    rows.map(async (row) => {
      const ticket = row.ticket;
      const qr =
        ticket && row.registration.status === 'confirmed' && ticket.status === 'valid'
          ? await QRCode.toDataURL(`CT:${ticket.ticketNo}:${ticket.code}`, {
              width: 240,
              margin: 1,
              color: { dark: '#0f172a', light: '#ffffff' }
            })
          : null;
      return { ...row, qr };
    })
  );

  return (
    <div className="page">
      <div className="flex items-end justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900">我的票</h1>
          <p className="mt-1 text-sm text-slate-500">共 {items.length} 条记录，入场时出示二维码或核销码</p>
        </div>
        <Link href="/activities" className="btn-ghost">
          继续找活动
        </Link>
      </div>

      {items.length === 0 ? (
        <div className="mt-6">
          <EmptyState title="还没有报名任何活动" hint="去活动广场看看最近有什么活动" />
        </div>
      ) : (
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          {items.map(({ registration, activity, ticket, qr }) => {
            if (!activity) return null;
            return (
              <article key={registration.id} className="card overflow-hidden">
                <div className="flex items-start justify-between gap-3 border-b border-dashed border-slate-200 p-4">
                  <div>
                    <p className="text-xs text-slate-400">{activity.categoryName}</p>
                    <h2 className="mt-0.5 text-base font-semibold text-slate-900">{activity.title}</h2>
                    <p className="mt-1 text-xs text-slate-500">
                      {fmtRange(activity.startAt, activity.endAt)} · {activity.location}
                    </p>
                  </div>
                  {registration.status === 'waitlist' ? (
                    <Badge tone="amber">候补中</Badge>
                  ) : ticket?.status === 'used' ? (
                    <Badge tone="slate">已核销</Badge>
                  ) : ticket?.status === 'invalid' ? (
                    <Badge tone="red">已作废</Badge>
                  ) : (
                    <Badge tone="green">待入场</Badge>
                  )}
                </div>

                <div className="flex items-center gap-4 p-4">
                  {qr ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={qr} alt="电子票二维码" className="h-28 w-28 rounded-lg border border-slate-100" />
                  ) : (
                    <div className="flex h-28 w-28 items-center justify-center rounded-lg border border-dashed border-slate-200 text-center text-[11px] leading-tight text-slate-400">
                      {registration.status === 'waitlist'
                        ? '候补中 暂无票据'
                        : ticket?.status === 'used'
                          ? '已核销 票据已使用'
                          : '票据已作废'}
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="text-xs text-slate-400">核销码</p>
                    <p className="font-mono text-2xl font-bold tracking-[0.25em] text-slate-900">
                      {ticket?.code ?? '——'}
                    </p>
                    <p className="mt-1 truncate font-mono text-[11px] text-slate-400">
                      {ticket?.ticketNo ?? '暂无票号'}
                    </p>
                    <p className="mt-2 text-[11px] text-slate-400">
                      {registration.status === 'waitlist'
                        ? `候补第 ${registration.seq} 位，有名额会自动发票`
                        : '请勿将二维码或核销码转发给他人'}
                    </p>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
