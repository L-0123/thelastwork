import { makeId, makeCode, makeTicketNo } from './ticket';
import { mutate, readDb } from './db';
import type {
  Activity,
  ActivityStatus,
  Db,
  Notification,
  Registration,
  Ticket,
  User
} from './types';

export type ActivityView = Activity & {
  categoryName: string;
  categoryColor: string;
  organizerName: string;
  confirmed: number;
  waitlist: number;
  remaining: number;
  isFull: boolean;
};

function decorate(db: Db, activity: Activity): ActivityView {
  const regs = db.registrations.filter((r) => r.activityId === activity.id);
  const confirmed = regs.filter((r) => r.status === 'confirmed').length;
  const waitlist = regs.filter((r) => r.status === 'waitlist').length;
  const category = db.categories.find((c) => c.id === activity.categoryId);
  const organizer = db.users.find((u) => u.id === activity.organizerId);
  return {
    ...activity,
    categoryName: category?.name ?? '未分类',
    categoryColor: category?.color ?? '#64748b',
    organizerName: organizer?.name ?? '未知',
    confirmed,
    waitlist,
    remaining: Math.max(activity.capacity - confirmed, 0),
    isFull: confirmed >= activity.capacity
  };
}

export function listActivities(options: {
  categoryId?: string;
  keyword?: string;
  statuses?: ActivityStatus[];
} = {}): ActivityView[] {
  const db = readDb();
  const { categoryId, keyword, statuses = ['published'] } = options;
  return db.activities
    .filter((a) => statuses.includes(a.status))
    .filter((a) => (categoryId ? a.categoryId === categoryId : true))
    .filter((a) =>
      keyword
        ? `${a.title}${a.summary}${a.tags.join('')}`.toLowerCase().includes(keyword.toLowerCase())
        : true
    )
    .sort((a, b) => a.startAt.localeCompare(b.startAt))
    .map((a) => decorate(db, a));
}

export function getActivity(id: string): ActivityView | null {
  const db = readDb();
  const activity = db.activities.find((a) => a.id === id);
  return activity ? decorate(db, activity) : null;
}

export function listByOrganizer(organizerId: string): ActivityView[] {
  const db = readDb();
  return db.activities
    .filter((a) => a.organizerId === organizerId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .map((a) => decorate(db, a));
}

export function listPending(): ActivityView[] {
  const db = readDb();
  return db.activities
    .filter((a) => a.status === 'pending')
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt))
    .map((a) => decorate(db, a));
}

export function roster(activityId: string) {
  const db = readDb();
  return db.registrations
    .filter((r) => r.activityId === activityId && r.status !== 'cancelled')
    .sort((a, b) => a.seq - b.seq)
    .map((r) => {
      const user = db.users.find((u) => u.id === r.userId);
      const ticket = db.tickets.find((t) => t.registrationId === r.id);
      return {
        registration: r,
        userName: user?.name ?? '未知',
        username: user?.username ?? '-',
        dept: user?.dept ?? '-',
        ticketNo: ticket?.ticketNo ?? '-',
        code: ticket?.code ?? '-',
        ticketStatus: ticket?.status ?? 'invalid'
      };
    });
}

export function myRegistrations(userId: string) {
  const db = readDb();
  return db.registrations
    .filter((r) => r.userId === userId && r.status !== 'cancelled')
    .map((r) => {
      const activity = db.activities.find((a) => a.id === r.activityId);
      const ticket = db.tickets.find((t) => t.registrationId === r.id);
      return {
        registration: r,
        activity: activity ? decorate(db, activity) : null,
        ticket: ticket ?? null
      };
    })
    .sort((a, b) => (a.activity?.startAt ?? '').localeCompare(b.activity?.startAt ?? ''));
}

export function myNotifications(userId: string): Notification[] {
  return readDb()
    .notifications.filter((n) => n.userId === userId)
    .sort((a, b) => b.at.localeCompare(a.at));
}

/** 报名：名额充足直接发票，名额已满自动进入候补队列。 */
export async function register(activityId: string, userId: string) {
  return mutate((db) => {
    const activity = db.activities.find((a) => a.id === activityId);
    if (!activity) return { ok: false as const, message: '活动不存在' };
    if (activity.status !== 'published') return { ok: false as const, message: '该活动当前不可报名' };
    if (new Date(activity.signupEndAt).getTime() < Date.now())
      return { ok: false as const, message: '报名已截止' };

    const exists = db.registrations.find(
      (r) =>
        r.activityId === activityId &&
        r.userId === userId &&
        (r.status === 'confirmed' || r.status === 'waitlist')
    );
    if (exists) return { ok: false as const, message: '你已报名该活动，请勿重复提交' };

    const confirmed = db.registrations.filter(
      (r) => r.activityId === activityId && r.status === 'confirmed'
    ).length;
    const seq = db.registrations.reduce((max, r) => Math.max(max, r.seq), 0) + 1;
    const now = new Date();
    const regId = makeId('reg');

    if (confirmed < activity.capacity) {
      db.registrations.push({
        id: regId,
        activityId,
        userId,
        status: 'confirmed',
        seq,
        createdAt: now.toISOString(),
        updatedAt: now.toISOString()
      });
      db.tickets.push({
        id: makeId('tk'),
        registrationId: regId,
        activityId,
        userId,
        ticketNo: makeTicketNo(activityId, seq, now),
        code: makeCode(regId),
        status: 'valid',
        issuedAt: now.toISOString()
      });
      db.notifications.push({
        id: makeId('ntf'),
        userId,
        title: '报名成功，电子票已生成',
        body: `「${activity.title}」已为你锁定名额，可在“我的票”中查看核销码。`,
        read: false,
        at: now.toISOString()
      });
      return { ok: true as const, status: 'confirmed' as const, message: '报名成功，电子票已生成' };
    }

    const position =
      db.registrations.filter((r) => r.activityId === activityId && r.status === 'waitlist').length +
      1;
    db.registrations.push({
      id: regId,
      activityId,
      userId,
      status: 'waitlist',
      seq,
      createdAt: now.toISOString(),
      updatedAt: now.toISOString()
    });
    db.notifications.push({
      id: makeId('ntf'),
      userId,
      title: '已进入候补队列',
      body: `「${activity.title}」名额已满，你当前位于候补第 ${position} 位，有名额释放时系统会自动为你发票。`,
      read: false,
      at: now.toISOString()
    });
    return {
      ok: true as const,
      status: 'waitlist' as const,
      message: `名额已满，已加入候补队列第 ${position} 位`
    };
  });
}

/** 取消报名：作废票据，并把候补队列第一位自动转正。 */
export async function cancelRegistration(registrationId: string, userId: string) {
  return mutate((db) => {
    const reg = db.registrations.find((r) => r.id === registrationId);
    if (!reg) return { ok: false as const, message: '报名记录不存在' };
    if (reg.userId !== userId) return { ok: false as const, message: '无权操作他人报名' };
    if (reg.status === 'cancelled') return { ok: false as const, message: '该报名已取消' };
    if (reg.status === 'waitlist') {
      reg.status = 'cancelled';
      reg.updatedAt = new Date().toISOString();
      return { ok: true as const, message: '已退出候补队列' };
    }

    const activity = db.activities.find((a) => a.id === reg.activityId)!;
    const ticket = db.tickets.find((t) => t.registrationId === reg.id);
    if (ticket && ticket.status === 'used')
      return { ok: false as const, message: '该票已核销，无法取消' };
    reg.status = 'cancelled';
    reg.updatedAt = new Date().toISOString();
    if (ticket) ticket.status = 'invalid';

    // 候补转正
    const next = db.registrations
      .filter((r) => r.activityId === activity.id && r.status === 'waitlist')
      .sort((a, b) => a.seq - b.seq)[0];
    if (next) {
      next.status = 'confirmed';
      next.updatedAt = new Date().toISOString();
      const now = new Date();
      db.tickets.push({
        id: makeId('tk'),
        registrationId: next.id,
        activityId: activity.id,
        userId: next.userId,
        ticketNo: makeTicketNo(activity.id, next.seq, now),
        code: makeCode(next.id),
        status: 'valid',
        issuedAt: now.toISOString()
      });
      db.notifications.push({
        id: makeId('ntf'),
        userId: next.userId,
        title: '候补成功，已为你发票',
        body: `「${activity.title}」有人取消报名，你已由候补转为正式名额，电子票已生成。`,
        read: false,
        at: now.toISOString()
      });
      return { ok: true as const, message: '已取消报名，候补同学已自动补位并收到电子票' };
    }
    return { ok: true as const, message: '已取消报名，名额已释放' };
  });
}

export async function createActivity(input: {
  title: string;
  categoryId: string;
  summary: string;
  description: string;
  location: string;
  startAt: string;
  endAt: string;
  signupEndAt: string;
  capacity: number;
  tags: string[];
  organizerId: string;
}) {
  return mutate((db) => {
    const activity: Activity = {
      id: makeId('act'),
      ...input,
      status: 'draft',
      createdAt: new Date().toISOString()
    };
    db.activities.push(activity);
    db.auditLogs.push({
      id: makeId('aud'),
      actorId: input.organizerId,
      action: 'activity.create',
      target: activity.id,
      detail: `创建活动「${activity.title}」`,
      at: new Date().toISOString()
    });
    return { ok: true as const, id: activity.id };
  });
}

const STATUS_ACTIONS: Record<string, { from: ActivityStatus[]; to: ActivityStatus; label: string }> = {
  submit: { from: ['draft', 'rejected'], to: 'pending', label: '提交审核' },
  publish: { from: ['pending'], to: 'published', label: '审核通过并发布' },
  reject: { from: ['pending'], to: 'rejected', label: '驳回' },
  finish: { from: ['published', 'closed'], to: 'finished', label: '标记结束' },
  withdraw: { from: ['pending'], to: 'draft', label: '撤回修改' }
};

export async function changeStatus(
  activityId: string,
  action: keyof typeof STATUS_ACTIONS,
  actor: User,
  note?: string
) {
  return mutate((db) => {
    const activity = db.activities.find((a) => a.id === activityId);
    if (!activity) return { ok: false as const, message: '活动不存在' };
    const rule = STATUS_ACTIONS[action];
    if (!rule) return { ok: false as const, message: '未知操作' };
    if (!rule.from.includes(activity.status))
      return { ok: false as const, message: '当前状态不允许该操作' };

    const isReviewer = actor.role === 'reviewer';
    const isOwner = activity.organizerId === actor.id;
    if ((action === 'publish' || action === 'reject') && !isReviewer)
      return { ok: false as const, message: '只有审核员可以执行审核操作' };
    if (!isReviewer && !isOwner) return { ok: false as const, message: '无权操作该活动' };

    activity.status = rule.to;
    if (action === 'reject') activity.reviewNote = note || '内容不符合发布要求';
    if (action === 'publish') activity.reviewNote = undefined;
    db.auditLogs.push({
      id: makeId('aud'),
      actorId: actor.id,
      action: `activity.${action}`,
      target: activity.id,
      detail: `${rule.label}「${activity.title}」${note ? `，说明：${note}` : ''}`,
      at: new Date().toISOString()
    });
    if (action === 'publish') {
      const regs = db.registrations.filter(
        (r) => r.activityId === activity.id && r.status === 'confirmed'
      );
      regs.forEach((r) => {
        db.notifications.push({
          id: makeId('ntf'),
          userId: r.userId,
          title: '活动已发布',
          body: `「${activity.title}」已通过审核并开放报名。`,
          read: false,
          at: new Date().toISOString()
        });
      });
    } else if (action === 'reject') {
      db.notifications.push({
        id: makeId('ntf'),
        userId: activity.organizerId,
        title: '活动审核未通过',
        body: `「${activity.title}」被驳回：${activity.reviewNote}`,
        read: false,
        at: new Date().toISOString()
      });
    }
    return { ok: true as const, message: `${rule.label}成功` };
  });
}

/** 现场核销：同一张票第二次核销会被拒绝，并留下核销流水。 */
export async function checkin(input: string, operator: User) {
  return mutate((db) => {
    const value = input.trim().toUpperCase();
    const ticket =
      db.tickets.find((t) => t.code.toUpperCase() === value) ??
      db.tickets.find((t) => t.ticketNo.toUpperCase() === value);

    const log = (result: 'ok' | 'duplicate' | 'invalid', message: string) => {
      db.checkinLogs.push({
        id: makeId('ck'),
        ticketNo: ticket?.ticketNo ?? value,
        activityId: ticket?.activityId ?? '-',
        operatorId: operator.id,
        at: new Date().toISOString(),
        result,
        message
      });
    };

    if (!ticket) {
      log('invalid', '核销码不存在');
      return { ok: false as const, message: '核销码不存在，请核对后重试' };
    }
    if (ticket.status === 'used') {
      log('duplicate', '重复核销被拒绝');
      return {
        ok: false as const,
        message: `该票已于 ${new Date(ticket.usedAt!).toLocaleString('zh-CN')} 核销，请勿重复核销`
      };
    }
    if (ticket.status === 'invalid') {
      log('invalid', '票据已作废');
      return { ok: false as const, message: '该票已作废（报名已取消）' };
    }

    const user = db.users.find((u) => u.id === ticket.userId);
    const activity = db.activities.find((a) => a.id === ticket.activityId);
    ticket.status = 'used';
    ticket.usedAt = new Date().toISOString();
    ticket.usedBy = operator.id;
    log('ok', '核销成功');
    return {
      ok: true as const,
      message: '核销成功',
      detail: {
        userName: user?.name ?? '未知',
        username: user?.username ?? '-',
        activityTitle: activity?.title ?? '-',
        ticketNo: ticket.ticketNo
      }
    };
  });
}

export async function markAllRead(userId: string) {
  return mutate((db) => {
    db.notifications.filter((n) => n.userId === userId).forEach((n) => (n.read = true));
    return { ok: true as const };
  });
}

export function recentCheckins(limit = 20) {
  const db = readDb();
  return db.checkinLogs
    .slice()
    .sort((a, b) => b.at.localeCompare(a.at))
    .slice(0, limit)
    .map((log) => ({
      ...log,
      activityTitle: db.activities.find((a) => a.id === log.activityId)?.title ?? '-',
      operatorName: db.users.find((u) => u.id === log.operatorId)?.name ?? '-'
    }));
}

export type { Registration, Ticket };
