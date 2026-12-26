'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import type { ActivityStatus, Role } from '@/lib/types';

type Props = {
  activityId: string;
  status: ActivityStatus;
  role: Role;
};

export function StatusActions({ activityId, status, role }: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState('');
  const [message, setMessage] = useState('');
  const [rejecting, setRejecting] = useState(false);
  const [note, setNote] = useState('');

  async function run(action: string, extra?: Record<string, unknown>) {
    setLoading(action);
    setMessage('');
    const response = await fetch(`/api/activities/${activityId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action, ...extra })
    });
    const data = await response.json();
    setLoading('');
    setMessage(data.message ?? (data.ok ? '操作成功' : '操作失败'));
    if (data.ok) {
      setRejecting(false);
      setNote('');
      router.refresh();
    }
  }

  const buttons: { action: string; label: string; className: string }[] = [];
  if (role === 'organizer') {
    if (status === 'draft' || status === 'rejected')
      buttons.push({ action: 'submit', label: '提交审核', className: 'btn-primary' });
    if (status === 'pending')
      buttons.push({ action: 'withdraw', label: '撤回修改', className: 'btn-ghost' });
    if (status === 'published' || status === 'closed')
      buttons.push({ action: 'finish', label: '标记活动结束', className: 'btn-ghost' });
  }
  if (role === 'reviewer' && status === 'pending') {
    buttons.push({ action: 'publish', label: '通过并发布', className: 'btn-primary' });
  }

  if (!buttons.length && !(role === 'reviewer' && status === 'pending')) return null;

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-2">
        {buttons.map((button) => (
          <button
            key={button.action}
            type="button"
            className={button.className}
            disabled={Boolean(loading)}
            onClick={() => run(button.action)}
          >
            {loading === button.action ? '处理中…' : button.label}
          </button>
        ))}
        {role === 'reviewer' && status === 'pending' ? (
          <button type="button" className="btn-danger" onClick={() => setRejecting((v) => !v)}>
            驳回
          </button>
        ) : null}
      </div>

      {rejecting ? (
        <div className="space-y-2 rounded-lg border border-slate-200 p-3">
          <textarea
            className="input h-20 resize-none"
            placeholder="请填写驳回原因，主办方会在通知中看到"
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />
          <button
            type="button"
            className="btn-danger"
            disabled={Boolean(loading)}
            onClick={() => run('reject', { note })}
          >
            {loading === 'reject' ? '提交中…' : '确认驳回'}
          </button>
        </div>
      ) : null}

      {message ? (
        <p className="rounded-lg bg-slate-100 px-3 py-2 text-xs text-slate-700">{message}</p>
      ) : null}
    </div>
  );
}
