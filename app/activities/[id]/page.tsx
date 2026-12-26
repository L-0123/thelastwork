import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ActivityActions } from '@/components/activity-actions';
import { Badge, Progress, StatusBadge } from '@/components/ui';
import { requireUser } from '@/lib/auth';
import { fmtDateTime, fmtRange, weekday } from '@/lib/format';
import { getActivity, myRegistrations } from '@/lib/repo';

export default function ActivityDetailPage({ params }: { params: { id: string } }) {
  const user = requireUser();
  const activity = getActivity(params.id);
  if (!activity) notFound();

  const mine = myRegistrations(user.id).find((item) => item.activity?.id === activity.id);
  const signupEnded = new Date(activity.signupEndAt).getTime() < Date.now();
  const isStudent = user.role === 'student';

  return (
    <div className="page">
      <Link href="/activities" className="text-sm text-slate-500 transition hover:text-slate-900">
        ← 返回活动广场
      </Link>

      <div className="mt-4 grid gap-5 lg:grid-cols-[1fr_320px]">
        <div className="space-y-5">
          <div className="card-pad">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className="rounded-full px-2 py-0.5 text-xs font-medium text-white"
                style={{ backgroundColor: activity.categoryColor }}
              >
                {activity.categoryName}
              </span>
              <StatusBadge status={activity.status} />
              {activity.tags.map((tag) => (
                <span key={tag} className="tag">
                  {tag}
                </span>
              ))}
            </div>
            <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-900">
              {activity.title}
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-slate-500">{activity.summary}</p>

            <dl className="mt-5 grid gap-3 border-t border-slate-100 pt-4 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-xs text-slate-400">活动时间</dt>
                <dd className="mt-0.5 text-slate-700">
                  {fmtRange(activity.startAt, activity.endAt)}（{weekday(activity.startAt)}）
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-400">活动地点</dt>
                <dd className="mt-0.5 text-slate-700">{activity.location}</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-400">主办方</dt>
                <dd className="mt-0.5 text-slate-700">{activity.organizerName}</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-400">报名截止</dt>
                <dd className="mt-0.5 text-slate-700">{fmtDateTime(activity.signupEndAt)}</dd>
              </div>
            </dl>
          </div>

          <div className="card-pad">
            <h2 className="text-base font-semibold text-slate-900">活动介绍</h2>
            <div className="mt-3 space-y-3 text-sm leading-7 text-slate-600">
              {activity.description.split('\n').filter(Boolean).map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
            </div>
          </div>

          <div className="card-pad">
            <h2 className="text-base font-semibold text-slate-900">入场须知</h2>
            <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-sm leading-6 text-slate-600">
              <li>报名成功后，电子票生成在“我的票”中，含二维码与 6 位核销码。</li>
              <li>入场时向工作人员出示二维码，或直接报出核销码。</li>
              <li>一张票只能核销一次，重复核销会被系统拒绝并记录操作流水。</li>
              <li>如需取消报名，请在报名截止前操作；取消后名额会自动释放给候补同学。</li>
            </ol>
          </div>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-20 lg:self-start">
          <div className="card-pad">
            <div className="flex items-baseline justify-between">
              <p className="text-sm text-slate-500">报名进度</p>
              <p className="text-sm font-semibold text-slate-900">
                {activity.confirmed}
                <span className="text-slate-400">/{activity.capacity}</span>
              </p>
            </div>
            <div className="mt-2">
              <Progress value={activity.confirmed} max={activity.capacity} />
            </div>
            <div className="mt-2 flex items-center justify-between text-xs text-slate-400">
              <span>剩余 {activity.remaining} 个名额</span>
              <span>候补 {activity.waitlist} 人</span>
            </div>

            <div className="mt-4">
              {isStudent ? (
                <ActivityActions
                  activityId={activity.id}
                  registration={
                    mine
                      ? {
                          id: mine.registration.id,
                          status: mine.registration.status as 'confirmed' | 'waitlist'
                        }
                      : null
                  }
                  remaining={activity.remaining}
                  isFull={activity.isFull}
                  signupEnded={signupEnded}
                />
              ) : (
                <p className="rounded-lg bg-slate-100 px-3 py-2 text-xs text-slate-600">
                  当前为
                  {user.role === 'organizer' ? '主办方' : user.role === 'reviewer' ? '审核员' : '检核员'}
                  账号，报名功能仅对学生开放
                </p>
              )}
            </div>

            {mine?.ticket && mine.registration.status === 'confirmed' ? (
              <div className="mt-4 rounded-xl bg-slate-50 p-3">
                <p className="text-xs text-slate-400">你的电子票</p>
                <p className="mt-1 font-mono text-lg font-semibold tracking-[0.2em] text-slate-900">
                  {mine.ticket.code}
                </p>
                <p className="mt-1 font-mono text-[11px] text-slate-400">{mine.ticket.ticketNo}</p>
                <Link href="/tickets" className="mt-2 inline-block text-xs text-brand-600 hover:underline">
                  查看电子票二维码 →
                </Link>
              </div>
            ) : null}
          </div>

          {activity.status === 'rejected' && activity.reviewNote ? (
            <div className="rounded-2xl border border-red-100 bg-red-50 p-4 text-xs text-red-700">
              审核意见：{activity.reviewNote}
            </div>
          ) : null}

          <div className="card-pad">
            <p className="text-xs text-slate-400">主办方联系方式</p>
            <p className="mt-1 text-sm text-slate-700">{activity.organizerName}</p>
            <p className="mt-1 text-xs text-slate-400">如对活动有疑问，可在活动开始前联系主办方</p>
            {activity.status === 'published' ? (
              <div className="mt-3">
                <Badge tone="blue">报名中</Badge>
              </div>
            ) : null}
          </div>
        </aside>
      </div>
    </div>
  );
}
