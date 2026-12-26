'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

type Result = {
  ok: boolean;
  message: string;
  detail?: { userName: string; username: string; activityTitle: string; ticketNo: string };
};

export function CheckinForm() {
  const router = useRouter();
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<Result | null>(null);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    const response = await fetch('/api/checkin', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code })
    });
    const data = (await response.json()) as Result;
    setLoading(false);
    setResult(data);
    if (data.ok) {
      setCode('');
      router.refresh();
    }
  }

  return (
    <div className="space-y-4">
      <form onSubmit={submit} className="flex flex-col gap-2 sm:flex-row">
        <input
          className="input sm:flex-1"
          placeholder="输入 6 位核销码或完整票号"
          value={code}
          onChange={(e) => setCode(e.target.value.toUpperCase())}
          maxLength={24}
        />
        <button type="submit" className="btn-primary sm:w-32" disabled={loading}>
          {loading ? '核销中…' : '核销'}
        </button>
      </form>

      {result ? (
        <div
          className={`rounded-xl border p-4 text-sm ${
            result.ok
              ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
              : 'border-red-200 bg-red-50 text-red-700'
          }`}
        >
          <p className="font-semibold">{result.ok ? '✓ ' : '✕ '}{result.message}</p>
          {result.detail ? (
            <dl className="mt-3 grid grid-cols-2 gap-y-1.5 text-xs">
              <dt className="text-emerald-700/70">持票人</dt>
              <dd>
                {result.detail.userName}（{result.detail.username}）
              </dd>
              <dt className="text-emerald-700/70">活动</dt>
              <dd>{result.detail.activityTitle}</dd>
              <dt className="text-emerald-700/70">票号</dt>
              <dd className="font-mono">{result.detail.ticketNo}</dd>
            </dl>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
