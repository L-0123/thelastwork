'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

type Props = {
  activityId: string;
  registration?: { id: string; status: 'confirmed' | 'waitlist' } | null;
  remaining: number;
  isFull: boolean;
  signupEnded: boolean;
};

export function ActivityActions({
  activityId,
  registration,
  remaining,
  isFull,
  signupEnded
}: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [tone, setTone] = useState<'ok' | 'err'>('ok');

  async function call(url: string, method: string) {
    setLoading(true);
    setMessage('');
    const response = await fetch(url, { method });
    const data = await response.json();
    setLoading(false);
    setTone(data.ok ? 'ok' : 'err');
    setMessage(data.message ?? (data.ok ? '操作成功' : '操作失败'));
    if (data.ok) router.refresh();
  }

  return (
    <div className="space-y-2">
      {registration ? (
        <>
          <div className="rounded-lg bg-emerald-50 px-3 py-2 text-xs text-emerald-700">
            {registration.status === 'confirmed'
              ? '你已报名成功，电子票在“我的票”中'
              : '你正在候补队列中，有名额释放会自动为你发票'}
          </div>
          <button
            type="button"
            className="btn-danger w-full"
            disabled={loading}
            onClick={() => call(`/api/registrations/${registration.id}`, 'DELETE')}
          >
            {loading ? '处理中…' : registration.status === 'waitlist' ? '退出候补' : '取消报名'}
          </button>
        </>
      ) : (
        <button
          type="button"
          className="btn-primary w-full"
          disabled={loading || signupEnded}
          onClick={() => call(`/api/activities/${activityId}/register`, 'POST')}
        >
          {signupEnded
            ? '报名已截止'
            : loading
              ? '提交中…'
              : isFull
                ? '名额已满，加入候补'
                : `立即报名（剩余 ${remaining} 个名额）`}
        </button>
      )}
      {message ? (
        <p
          className={`rounded-lg px-3 py-2 text-xs ${
            tone === 'ok' ? 'bg-slate-100 text-slate-700' : 'bg-red-50 text-red-600'
          }`}
        >
          {message}
        </p>
      ) : null}
    </div>
  );
}
