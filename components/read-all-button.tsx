'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

export function ReadAllButton() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  return (
    <button
      type="button"
      className="btn-ghost"
      disabled={loading}
      onClick={async () => {
        setLoading(true);
        await fetch('/api/notifications/read', { method: 'POST' });
        setLoading(false);
        router.refresh();
      }}
    >
      {loading ? '处理中…' : '全部标记为已读'}
    </button>
  );
}
