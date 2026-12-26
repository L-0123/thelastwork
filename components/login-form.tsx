'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

const DEMO = [
  { role: '学生', username: '20260301', name: '林一鸣' },
  { role: '主办方', username: 'T2026101', name: '沈亦然' },
  { role: '审核员', username: 'A0001', name: '周老师' },
  { role: '检核员', username: 'C0001', name: '陈可' }
];

export function LoginForm() {
  const router = useRouter();
  const [username, setUsername] = useState('20260301');
  const [password, setPassword] = useState('123456');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError('');
    const response = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password })
    });
    const data = await response.json();
    setLoading(false);
    if (!data.ok) {
      setError(data.message ?? '登录失败');
      return;
    }
    router.replace(data.redirect);
    router.refresh();
  }

  return (
    <div className="w-full max-w-md">
      <form onSubmit={submit} className="card-pad">
        <h1 className="text-lg font-semibold text-slate-900">登录校园活动票务平台</h1>
        <p className="mt-1 text-xs text-slate-500">
          使用学号或工号登录，不同角色进入不同的工作台
        </p>

        <div className="mt-5 space-y-3">
          <div>
            <label className="label" htmlFor="username">
              学号 / 工号
            </label>
            <input
              id="username"
              className="input"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              autoComplete="username"
            />
          </div>
          <div>
            <label className="label" htmlFor="password">
              密码
            </label>
            <input
              id="password"
              type="password"
              className="input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
            />
          </div>
        </div>

        {error ? (
          <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-xs text-red-600">{error}</p>
        ) : null}

        <button type="submit" className="btn-primary mt-5 w-full" disabled={loading}>
          {loading ? '登录中…' : '登录'}
        </button>

        <div className="mt-5 border-t border-slate-100 pt-4">
          <p className="mb-2 text-xs text-slate-400">演示账号（密码均为 123456）</p>
          <div className="grid grid-cols-2 gap-2">
            {DEMO.map((item) => (
              <button
                key={item.username}
                type="button"
                className="rounded-lg border border-slate-200 px-2 py-1.5 text-left text-xs text-slate-600 transition hover:border-brand-500 hover:text-brand-700"
                onClick={() => {
                  setUsername(item.username);
                  setPassword('123456');
                }}
              >
                <span className="font-medium">{item.role}</span>
                <span className="ml-1 text-slate-400">{item.name}</span>
              </button>
            ))}
          </div>
        </div>
      </form>
    </div>
  );
}
