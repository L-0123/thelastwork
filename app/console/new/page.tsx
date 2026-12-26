import Link from 'next/link';
import { NewActivityForm } from '@/components/new-activity-form';
import { requireRole } from '@/lib/auth';
import { readDb } from '@/lib/db';

export default function NewActivityPage() {
  requireRole(['organizer']);
  const categories = readDb().categories.map((c) => ({ id: c.id, name: c.name }));

  return (
    <div className="page max-w-3xl">
      <Link href="/console" className="text-sm text-slate-500 transition hover:text-slate-900">
        ← 返回工作台
      </Link>
      <div className="card-pad mt-4">
        <h1 className="text-lg font-semibold text-slate-900">发布新活动</h1>
        <p className="mt-1 text-xs text-slate-500">
          先保存为草稿，确认信息无误后提交审核；审核通过后自动出现在活动广场
        </p>
        <div className="mt-5">
          <NewActivityForm categories={categories} />
        </div>
      </div>
    </div>
  );
}
