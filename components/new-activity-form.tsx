'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

type Category = { id: string; name: string };

export function NewActivityForm({ categories }: { categories: Category[] }) {
  const router = useRouter();
  const [form, setForm] = useState({
    title: '',
    categoryId: categories[0]?.id ?? '',
    summary: '',
    description: '',
    location: '',
    startAt: '',
    endAt: '',
    signupEndAt: '',
    capacity: '50',
    tags: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const set = (key: keyof typeof form) => (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm((prev) => ({ ...prev, [key]: event.target.value }));

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError('');
    const response = await fetch('/api/activities', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form)
    });
    const data = await response.json();
    setLoading(false);
    if (!data.ok) {
      setError(data.message ?? '创建失败');
      return;
    }
    router.push(`/console/activities/${data.id}`);
    router.refresh();
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label className="label">活动名称</label>
          <input className="input" value={form.title} onChange={set('title')} placeholder="例如：非遗扎染体验课" />
        </div>
        <div>
          <label className="label">活动分类</label>
          <select className="input" value={form.categoryId} onChange={set('categoryId')}>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="label">人数上限</label>
          <input className="input" type="number" min={1} value={form.capacity} onChange={set('capacity')} />
        </div>
        <div className="sm:col-span-2">
          <label className="label">一句话简介</label>
          <input className="input" value={form.summary} onChange={set('summary')} maxLength={120} />
        </div>
        <div className="sm:col-span-2">
          <label className="label">活动详情</label>
          <textarea className="input h-28 resize-none" value={form.description} onChange={set('description')} />
        </div>
        <div className="sm:col-span-2">
          <label className="label">活动地点</label>
          <input className="input" value={form.location} onChange={set('location')} />
        </div>
        <div>
          <label className="label">开始时间</label>
          <input className="input" type="datetime-local" value={form.startAt} onChange={set('startAt')} />
        </div>
        <div>
          <label className="label">结束时间</label>
          <input className="input" type="datetime-local" value={form.endAt} onChange={set('endAt')} />
        </div>
        <div>
          <label className="label">报名截止时间</label>
          <input className="input" type="datetime-local" value={form.signupEndAt} onChange={set('signupEndAt')} />
        </div>
        <div>
          <label className="label">标签（逗号分隔，最多 5 个）</label>
          <input className="input" value={form.tags} onChange={set('tags')} placeholder="手作, 非遗" />
        </div>
      </div>

      {error ? <p className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-600">{error}</p> : null}

      <div className="flex items-center gap-3">
        <button type="submit" className="btn-primary" disabled={loading}>
          {loading ? '保存中…' : '保存为草稿'}
        </button>
        <p className="text-xs text-slate-400">保存后需要提交审核，审核通过才会出现在活动广场</p>
      </div>
    </form>
  );
}
