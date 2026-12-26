export type Role = 'student' | 'organizer' | 'reviewer' | 'checker';

export type ActivityStatus =
  | 'draft' // 草稿
  | 'pending' // 待审核
  | 'rejected' // 已驳回
  | 'published' // 报名中
  | 'closed' // 已截止
  | 'finished'; // 已结束

export type RegStatus = 'confirmed' | 'waitlist' | 'cancelled' | 'invalid';
export type TicketStatus = 'valid' | 'used' | 'invalid';

export interface User {
  id: string;
  username: string; // 学号 / 工号
  name: string;
  role: Role;
  dept: string;
  salt: string;
  passwordHash: string;
  createdAt: string;
}

export interface Category {
  id: string;
  name: string;
  color: string;
}

export interface Activity {
  id: string;
  title: string;
  categoryId: string;
  summary: string;
  description: string;
  location: string;
  startAt: string;
  endAt: string;
  signupEndAt: string;
  capacity: number;
  organizerId: string;
  status: ActivityStatus;
  reviewNote?: string;
  createdAt: string;
  tags: string[];
}

export interface Registration {
  id: string;
  activityId: string;
  userId: string;
  status: RegStatus;
  seq: number; // 报名序号, 用于候补排序
  createdAt: string;
  updatedAt: string;
}

export interface Ticket {
  id: string;
  registrationId: string;
  activityId: string;
  userId: string;
  ticketNo: string; // 票据编号
  code: string; // 6 位核销码
  status: TicketStatus;
  issuedAt: string;
  usedAt?: string;
  usedBy?: string;
}

export interface CheckinLog {
  id: string;
  ticketNo: string;
  activityId: string;
  operatorId: string;
  at: string;
  result: 'ok' | 'duplicate' | 'invalid';
  message: string;
}

export interface AuditLog {
  id: string;
  actorId: string;
  action: string;
  target: string;
  detail: string;
  at: string;
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  body: string;
  read: boolean;
  at: string;
}

export interface Db {
  users: User[];
  categories: Category[];
  activities: Activity[];
  registrations: Registration[];
  tickets: Ticket[];
  checkinLogs: CheckinLog[];
  auditLogs: AuditLog[];
  notifications: Notification[];
}

export const ROLE_LABEL: Record<Role, string> = {
  student: '学生',
  organizer: '主办方',
  reviewer: '审核员',
  checker: '检核员'
};

export const STATUS_LABEL: Record<ActivityStatus, string> = {
  draft: '草稿',
  pending: '待审核',
  rejected: '已驳回',
  published: '报名中',
  closed: '已截止',
  finished: '已结束'
};
