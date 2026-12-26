import type { Metadata } from 'next';
import { Nav } from '@/components/nav';
import './globals.css';

export const metadata: Metadata = {
  title: '校园活动发布与电子票核销平台',
  description:
    '低代码开发实践结课作品：面向校园活动的发布、审核、报名、候补与电子票核销一体化平台。'
};

export const dynamic = 'force-dynamic';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN">
      <body>
        <Nav />
        <main className="min-h-[calc(100vh-3.5rem)]">{children}</main>
        <footer className="border-t border-slate-200 bg-white py-6 text-center text-xs text-slate-400">
          校园活动发布与电子票核销平台 · 低代码开发实践课程作品
        </footer>
      </body>
    </html>
  );
}
