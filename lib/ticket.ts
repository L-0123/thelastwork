import crypto from 'node:crypto';

/**
 * 票据编号与核销码生成规则。
 * 核销码不是随机数，而是由报名 ID 参与 HMAC 计算得到，
 * 因此无法通过猜测枚举出某场活动的有效码，也不需要额外的码表。
 */
function secret(): string {
  return process.env.SESSION_SECRET || 'campus-ticket-dev-secret';
}

export function makeCode(registrationId: string): string {
  return crypto
    .createHmac('sha256', secret())
    .update(`code:${registrationId}`)
    .digest('hex')
    .slice(0, 6)
    .toUpperCase();
}

export function makeTicketNo(activityId: string, seq: number, createdAt: Date): string {
  const ymd = createdAt.toISOString().slice(0, 10).replace(/-/g, '');
  const act = activityId.slice(-4).toUpperCase();
  return `CT${ymd}${act}${String(seq).padStart(4, '0')}`;
}

export function makeId(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}${crypto.randomBytes(3).toString('hex')}`;
}
