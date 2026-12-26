import { redirect } from 'next/navigation';
import { LoginForm } from '@/components/login-form';
import { getCurrentUser, homeOf } from '@/lib/auth';

export default function LoginPage() {
  const user = getCurrentUser();
  if (user) redirect(homeOf(user.role));

  return (
    <div className="flex min-h-[calc(100vh-3.5rem)] items-center justify-center px-4 py-10">
      <div className="grid w-full max-w-4xl gap-8 lg:grid-cols-2 lg:items-center">
        <div className="hidden lg:block">
          <p className="text-xs font-semibold uppercase tracking-widest text-brand-600">
            Campus Ticket
          </p>
          <h2 className="mt-3 text-3xl font-bold leading-snug tracking-tight text-slate-900">
            一场活动，
            <br />
            从发布到核销只有一条链路
          </h2>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-500">
            主办方提交活动 → 审核员审核发布 → 学生报名领取电子票 → 现场核销登记。
            名额满自动转候补，有人取消自动补位。
          </p>
          <ul className="mt-6 space-y-2 text-sm text-slate-600">
            <li>· 四种角色，各自独立的工作台</li>
            <li>· 电子票二维码 + 6 位核销码，防重复核销</li>
            <li>· 报名、核销明细实时汇总成数据看板</li>
          </ul>
        </div>
        <div className="flex justify-center lg:justify-end">
          <LoginForm />
        </div>
      </div>
    </div>
  );
}
