import crypto from 'node:crypto';
import { makeCode, makeTicketNo } from './ticket';
import type { Activity, Db, Registration, Role, Ticket, User } from './types';

/** 演示数据：口令统一为 123456，日期以“当前时间”为基准生成，保证任何时候打开都有进行中的活动。 */

const PASSWORD = '123456';

function hash(password: string, salt: string): string {
  return crypto.scryptSync(password, salt, 32).toString('hex');
}

function makeUser(
  id: string,
  username: string,
  name: string,
  role: Role,
  dept: string,
  createdAt: string
): User {
  const salt = crypto.createHash('sha1').update(id).digest('hex').slice(0, 16);
  return { id, username, name, role, dept, salt, passwordHash: hash(PASSWORD, salt), createdAt };
}

export function buildSeed(): Db {
  const base = new Date();
  const at = (offsetDays: number, hour = 19, minute = 0): string => {
    const d = new Date(base);
    d.setDate(d.getDate() + offsetDays);
    d.setHours(hour, minute, 0, 0);
    return d.toISOString();
  };

  const users: User[] = [
    makeUser('u_stu1', '20260301', '林一鸣', 'student', '软件工程 2601 班', at(-40)),
    makeUser('u_stu2', '20260302', '苏晚晴', 'student', '软件工程 2601 班', at(-40)),
    makeUser('u_stu3', '20260303', '郑博文', 'student', '软件工程 2602 班', at(-40)),
    makeUser('u_stu4', '20260304', '许知远', 'student', '数字媒体 2601 班', at(-38)),
    makeUser('u_stu5', '20260305', '何若初', 'student', '软件工程 2602 班', at(-38)),
    makeUser('u_stu6', '20260306', '孟星野', 'student', '电子商务 2601 班', at(-30)),
    makeUser('u_org1', 'T2026101', '沈亦然', 'organizer', '校学生会 活动部', at(-60)),
    makeUser('u_org2', 'T2026102', '顾清和', 'organizer', '计算机学院 团委', at(-60)),
    makeUser('u_rev1', 'A0001', '周老师', 'reviewer', '学生工作处', at(-90)),
    makeUser('u_chk1', 'C0001', '陈可', 'checker', '青年志愿者协会', at(-50))
  ];

  const categories = [
    { id: 'c_art', name: '文艺演出', color: '#8b5cf6' },
    { id: 'c_lecture', name: '学术讲座', color: '#3b6ef6' },
    { id: 'c_sport', name: '体育竞赛', color: '#ef7d2f' },
    { id: 'c_volunteer', name: '志愿服务', color: '#10a37f' },
    { id: 'c_club', name: '社团活动', color: '#e0518c' }
  ];

  const activities: Activity[] = [
    {
      id: 'act_singer',
      title: '校园十佳歌手大赛 · 决赛',
      categoryId: 'c_art',
      summary: '十二强选手同台竞演，现场设大众评审席，凭电子票入场。',
      description:
        '经过三轮初赛与复赛，十二位选手进入决赛。决赛分为“自选曲目”“致敬经典”两轮，现场设 50 个大众评审席位，评分占最终成绩的 30%。\n\n入场方式：报名成功后在小程序“我的票”中出示电子票二维码，工作人员扫码或输入 6 位核销码即可入场，一票一人，不得转赠。',
      location: '大学生活动中心 大礼堂',
      startAt: at(3, 19),
      endAt: at(3, 21, 30),
      signupEndAt: at(2, 22),
      capacity: 300,
      organizerId: 'u_org1',
      status: 'published',
      createdAt: at(-6),
      tags: ['决赛', '大众评审', '凭票入场']
    },
    {
      id: 'act_ai',
      title: 'AI 提示词工程 · 小班工作坊',
      categoryId: 'c_lecture',
      summary: '限额 5 人，两小时上手把需求写清楚，现场用真实项目练。',
      description:
        '课程内容：如何把一个模糊需求拆成结构化的提示词；如何用“角色 + 约束 + 输出格式”控制生成结果；现场用结课项目做实战改写。\n\n为保证每人都有上机时间，本场严格限额 5 人。名额满后可加入候补队列，一旦有人取消，系统会自动为候补第一位发放电子票并推送通知。',
      location: '信息工程学院 A305 机房',
      startAt: at(5, 14),
      endAt: at(5, 16),
      signupEndAt: at(4, 20),
      capacity: 5,
      organizerId: 'u_org2',
      status: 'published',
      createdAt: at(-4),
      tags: ['限额', '上机实操', '候补队列']
    },
    {
      id: 'act_basket',
      title: '秋季篮球联赛 · 揭幕战',
      categoryId: 'c_sport',
      summary: '软件工程 2601 对阵数字媒体 2601，现场设观众助威区。',
      description:
        '本届篮球联赛共有 16 支队伍报名，揭幕战由上届亚军软件工程 2601 对阵数字媒体 2601。观众凭电子票入场，座位不设对号入座，建议提前 20 分钟检票。',
      location: '东区塑胶篮球场',
      startAt: at(1, 16),
      endAt: at(1, 18),
      signupEndAt: at(1, 12),
      capacity: 80,
      organizerId: 'u_org1',
      status: 'published',
      createdAt: at(-8),
      tags: ['联赛', '户外']
    },
    {
      id: 'act_read',
      title: '闭馆夜读 · 静读两小时',
      categoryId: 'c_volunteer',
      summary: '图书馆闭馆后开放一层自习区，两小时不碰手机，只读书。',
      description:
        '活动由读者协会发起，图书馆提供场地。入场时手机需放入信封袋封存，两小时结束后可自行取回。现场提供热水与书单推荐。',
      location: '图书馆 一层自习区',
      startAt: at(7, 20),
      endAt: at(7, 22),
      signupEndAt: at(6, 18),
      capacity: 40,
      organizerId: 'u_org2',
      status: 'published',
      createdAt: at(-2),
      tags: ['静读', '无手机']
    },
    {
      id: 'act_club',
      title: '社团招新嘉年华',
      categoryId: 'c_club',
      summary: '32 个社团集中摆摊，现场扫码报名，下午有社团展演。',
      description:
        '全校 32 个学生社团在中心广场集中招新，现场设置展演舞台与体验区。为避免拥挤，本届招新采用分时段预约入场，报名成功后按电子票上的时段到场。',
      location: '中心广场',
      startAt: at(10, 9),
      endAt: at(10, 17),
      signupEndAt: at(9, 18),
      capacity: 500,
      organizerId: 'u_org2',
      status: 'pending',
      createdAt: at(-1),
      tags: ['招新', '分时段']
    },
    {
      id: 'act_cycling',
      title: '周末城市骑行 · 郑东新区线',
      categoryId: 'c_sport',
      summary: '全程 26 公里，配备随队保障车，需自备头盔。',
      description:
        '路线：学校南门 — 龙子湖 — 如意湖 — 返回。全程 26 公里，配 2 名随队保障人员与 1 辆保障车。参与者需自备头盔与饮用水。',
      location: '学校南门集合',
      startAt: at(12, 7, 30),
      endAt: at(12, 12),
      signupEndAt: at(11, 20),
      capacity: 30,
      organizerId: 'u_org1',
      status: 'draft',
      createdAt: at(0),
      tags: ['骑行', '户外', '需自备装备']
    },
    {
      id: 'act_tiedye',
      title: '非遗扎染体验课',
      categoryId: 'c_club',
      summary: '已结束。跟着非遗传承人做一块自己的扎染方巾。',
      description: '活动已结束。现场由非遗传承人讲解扎染历史与技法，每位参与者完成一块方巾作品。',
      location: '艺术设计学院 手工坊',
      startAt: at(-5, 14),
      endAt: at(-5, 16, 30),
      signupEndAt: at(-6, 20),
      capacity: 24,
      organizerId: 'u_org2',
      status: 'finished',
      createdAt: at(-20),
      tags: ['非遗', '手作']
    },
    {
      id: 'act_lecture',
      title: '学风建设宣讲会（时间冲突场次）',
      categoryId: 'c_lecture',
      summary: '因与大礼堂场地冲突，审核未通过。',
      description: '原计划在大礼堂举办，与十佳歌手决赛彩排时间冲突，已驳回，建议改期。',
      location: '大学生活动中心 大礼堂',
      startAt: at(3, 15),
      endAt: at(3, 17),
      signupEndAt: at(2, 20),
      capacity: 150,
      organizerId: 'u_org1',
      status: 'rejected',
      reviewNote: '与十佳歌手决赛彩排时间冲突，请调整至 4 月 10 日之后重新提交。',
      createdAt: at(-3),
      tags: ['宣讲']
    }
  ];

  const registrations: Registration[] = [];
  const tickets: Ticket[] = [];
  let seq = 0;

  const register = (activityId: string, userId: string, status: 'confirmed' | 'waitlist' = 'confirmed') => {
    seq += 1;
    const activity = activities.find((a) => a.id === activityId)!;
    const createdAt = at(-2, 10, seq % 50);
    const regId = `reg_${activityId.slice(4)}_${seq}`;
    registrations.push({
      id: regId,
      activityId,
      userId,
      status,
      seq,
      createdAt,
      updatedAt: createdAt
    });
    if (status === 'confirmed') {
      tickets.push({
        id: `tk_${regId}`,
        registrationId: regId,
        activityId,
        userId,
        ticketNo: makeTicketNo(activity.id, seq, new Date(createdAt)),
        code: makeCode(regId),
        status: 'valid',
        issuedAt: createdAt
      });
    }
    return regId;
  };

  // 十佳歌手：6 人报名
  ['u_stu1', 'u_stu2', 'u_stu3', 'u_stu4', 'u_stu5', 'u_stu6'].forEach((u) =>
    register('act_singer', u)
  );
  // AI 工作坊：5 人满员 + 1 人候补（演示候补队列）
  ['u_stu2', 'u_stu3', 'u_stu4', 'u_stu5', 'u_stu6'].forEach((u) => register('act_ai', u));
  register('act_ai', 'u_stu1', 'waitlist');
  // 篮球赛：3 人
  ['u_stu1', 'u_stu3', 'u_stu5'].forEach((u) => register('act_basket', u));
  // 夜读：2 人
  ['u_stu2', 'u_stu6'].forEach((u) => register('act_read', u));
  // 已结束的扎染：4 人，其中 3 张票已核销
  const tiedye = ['u_stu1', 'u_stu2', 'u_stu3', 'u_stu4'].map((u) => register('act_tiedye', u));
  tiedye.slice(0, 3).forEach((regId, i) => {
    const ticket = tickets.find((t) => t.registrationId === regId)!;
    ticket.status = 'used';
    ticket.usedAt = at(-5, 14, 5 + i * 3);
    ticket.usedBy = 'u_chk1';
  });

  const checkinLogs = tiedye.slice(0, 3).map((regId, i) => {
    const ticket = tickets.find((t) => t.registrationId === regId)!;
    return {
      id: `ck_${i + 1}`,
      ticketNo: ticket.ticketNo,
      activityId: 'act_tiedye',
      operatorId: 'u_chk1',
      at: ticket.usedAt!,
      result: 'ok' as const,
      message: '核销成功'
    };
  });

  const notifications = [
    {
      id: 'ntf_1',
      userId: 'u_stu1',
      title: '候补提醒',
      body: '你报名的「AI 提示词工程·小班工作坊」已满员，你当前位于候补队列第 1 位，有名额释放时会自动为你发票。',
      read: false,
      at: at(-1, 9)
    },
    {
      id: 'ntf_2',
      userId: 'u_stu1',
      title: '电子票已生成',
      body: '「校园十佳歌手大赛·决赛」报名成功，电子票已生成，可在“我的票”中查看核销码。',
      read: false,
      at: at(-2, 10)
    }
  ];

  const auditLogs = [
    {
      id: 'aud_1',
      actorId: 'u_org2',
      action: 'activity.submit',
      target: 'act_club',
      detail: '提交活动「社团招新嘉年华」进入审核',
      at: at(-1, 20)
    },
    {
      id: 'aud_2',
      actorId: 'u_rev1',
      action: 'activity.reject',
      target: 'act_lecture',
      detail: '驳回「学风建设宣讲会」，原因：场地时间冲突',
      at: at(-3, 11)
    },
    {
      id: 'aud_3',
      actorId: 'u_org2',
      action: 'activity.publish',
      target: 'act_ai',
      detail: '发布活动「AI 提示词工程·小班工作坊」',
      at: at(-4, 16)
    }
  ];

  return {
    users,
    categories,
    activities,
    registrations,
    tickets,
    checkinLogs,
    auditLogs,
    notifications
  };
}

export const DEMO_ACCOUNTS = [
  { role: '学生', username: '20260301', name: '林一鸣' },
  { role: '主办方', username: 'T2026101', name: '沈亦然' },
  { role: '审核员', username: 'A0001', name: '周老师' },
  { role: '检核员', username: 'C0001', name: '陈可' }
];
