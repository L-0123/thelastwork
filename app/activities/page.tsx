import Link from 'next/link';
import { requireUser } from '@/lib/auth';
import { readDb } from '@/lib/db';
import { fmtRange, weekday } from '@/lib/format';
import { listActivities } from '@/lib/repo';
import { Badge, EmptyState, Progress } from '@/components/ui';

export default function ActivitiesPage({
  searchParams
}: {
  searchParams: { categoryId?: string; keyword?: string };
}) {
  const user = requireUser();
  const categories = readDb().categories;
  const activities = listActivities({
    categoryId: searchParams.categoryId,
    keyword: searchParams.keyword
  });

  return (
    <div className="page">
      <div className="rounded-2xl bg-gradient-to-r from-brand-700 to-brand-500 px-6 py-7 text-white">
        <p className="text-xs uppercase tracking-widest text-white/70">活动广场</p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight">这周校园里有什么</h1>
        <p className="mt-1.5 text-sm text-white/80">
          共 {activities.length} 场活动开放报名，报名成功后凭电子票入场
        </p>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-2">
        <Link
          href="/activities"
          className={`rounded-full border px-3 py-1.5 text-sm transition ${
            searchParams.categoryId
              ? 'border-slate-200 bg-white text-slate-600'
              : 'border-brand-500 bg-brand-50 text-brand-700'
          }`}
        >
          全部
        </Link>
        {categories.map((category) => (
          <Link
            key={category.id}
            href={`/activities?categoryId=${category.id}`}
            className={`rounded-full border px-3 py-1.5 text-sm transition ${
              searchParams.categoryId === category.id
                ? 'border-brand-500 bg-brand-50 text-brand-700'
                : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
            }`}
          >
            {category.name}
          </Link>
        ))}
        <span className="ml-auto text-xs text-slate-400">当前身份：{user.name}</span>
      </div>

      {activities.length === 0 ? (
        <div className="mt-6">
          <EmptyState title="没有符合条件的活动" hint="换个分类看看，或等待新的活动发布" />
        </div>
      ) : (
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {activities.map((activity) => (
            <Link key={activity.id} href={`/activities/${activity.id}`} className="group">
              <article className="card h-full overflow-hidden transition hover:-translate-y-0.5 hover:shadow-lg">
                <div
                  className="flex h-24 items-end px-4 pb-3"
                  style={{
                    background: `linear-gradient(135deg, ${activity.categoryColor}22, ${activity.categoryColor}55)`
                  }}
                >
                  <span
                    className="rounded-full px-2 py-0.5 text-xs font-medium text-white"
                    style={{ backgroundColor: activity.categoryColor }}
                  >
                    {activity.categoryName}
                  </span>
                </div>
                <div className="p-4">
                  <h3 className="line-clamp-1 text-base font-semibold text-slate-900 group-hover:text-brand-700">
                    {activity.title}
                  </h3>
                  <p className="mt-1 line-clamp-2 h-9 text-xs leading-relaxed text-slate-500">
                    {activity.summary}
                  </p>
                  <dl className="mt-3 space-y-1 text-xs text-slate-500">
                    <div className="flex gap-1.5">
                      <dt className="text-slate-400">时间</dt>
                      <dd>{fmtRange(activity.startAt, activity.endAt)}（{weekday(activity.startAt)}）</dd>
                    </div>
                    <div className="flex gap-1.5">
                      <dt className="text-slate-400">地点</dt>
                      <dd className="truncate">{activity.location}</dd>
                    </div>
                  </dl>
                  <div className="mt-3">
                    <div className="mb-1 flex items-center justify-between text-xs">
                      <span className="text-slate-400">
                        已报名 {activity.confirmed}/{activity.capacity}
                      </span>
                      {activity.isFull ? <Badge tone="red">已满</Badge> : <Badge tone="green">可报名</Badge>}
                    </div>
                    <Progress value={activity.confirmed} max={activity.capacity} />
                  </div>
                </div>
              </article>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
