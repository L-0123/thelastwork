import { readDb } from './db';

export interface Stats {
  activityTotal: number;
  publishedTotal: number;
  registrationTotal: number;
  ticketIssued: number;
  ticketUsed: number;
  checkinRate: number;
  waitlistTotal: number;
  byCategory: { name: string; color: string; value: number }[];
  topActivities: { title: string; value: number; capacity: number }[];
  trend: { label: string; value: number }[];
}

/** 看板统计：全部由报名与核销明细实时聚合，没有额外的汇总表，避免双写不一致。 */
export function buildStats(): Stats {
  const db = readDb();
  const active = db.registrations.filter((r) => r.status !== 'cancelled');
  const tickets = db.tickets.filter((t) => t.status !== 'invalid');
  const used = tickets.filter((t) => t.status === 'used');

  const byCategory = db.categories.map((c) => ({
    name: c.name,
    color: c.color,
    value: active.filter((r) => {
      const a = db.activities.find((x) => x.id === r.activityId);
      return a?.categoryId === c.id;
    }).length
  }));

  const topActivities = db.activities
    .map((a) => ({
      title: a.title,
      value: active.filter((r) => r.activityId === a.id).length,
      capacity: a.capacity
    }))
    .sort((x, y) => y.value - x.value)
    .slice(0, 5);

  const trend: { label: string; value: number }[] = [];
  for (let i = 6; i >= 0; i -= 1) {
    const day = new Date();
    day.setDate(day.getDate() - i);
    const key = day.toISOString().slice(0, 10);
    trend.push({
      label: `${day.getMonth() + 1}/${day.getDate()}`,
      value: db.registrations.filter((r) => r.createdAt.slice(0, 10) === key).length
    });
  }

  return {
    activityTotal: db.activities.length,
    publishedTotal: db.activities.filter((a) => a.status === 'published').length,
    registrationTotal: active.length,
    ticketIssued: tickets.length,
    ticketUsed: used.length,
    checkinRate: tickets.length ? Math.round((used.length / tickets.length) * 100) : 0,
    waitlistTotal: active.filter((r) => r.status === 'waitlist').length,
    byCategory,
    topActivities,
    trend
  };
}
