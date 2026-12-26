import fs from 'node:fs';
import path from 'node:path';
import { buildSeed } from './seed';
import type { Db } from './types';

/**
 * 轻量数据层。
 * 课程作品阶段使用单文件 JSON 存储，好处是零成本部署、可直接查看表结构；
 * 所有读写都收敛在 readDb / mutate 两个函数里，将来替换为 Postgres 只需改这一层。
 */
function resolveDataDir(): string {
  if (process.env.DATA_DIR) return process.env.DATA_DIR;
  if (process.env.VERCEL) return '/tmp/campus-ticket';
  return path.join(process.cwd(), '.data');
}

const DATA_DIR = resolveDataDir();
const DB_FILE = path.join(DATA_DIR, 'db.json');

let cache: Db | null = null;
let queue: Promise<unknown> = Promise.resolve();

function persist(db: Db): void {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const tmp = path.join(DATA_DIR, `db.${process.pid}.tmp`);
  fs.writeFileSync(tmp, JSON.stringify(db, null, 2), 'utf8');
  fs.renameSync(tmp, DB_FILE); // 先写临时文件再改名, 避免读到半截内容
}

function load(): Db {
  if (cache) return cache;
  try {
    cache = JSON.parse(fs.readFileSync(DB_FILE, 'utf8')) as Db;
  } catch {
    cache = buildSeed();
    persist(cache);
  }
  return cache;
}

export function readDb(): Db {
  return load();
}

/** 串行执行写操作, 保证“查名额 + 扣名额”这类复合操作不会互相穿插。 */
export async function mutate<T>(fn: (db: Db) => T | Promise<T>): Promise<T> {
  const run = queue.then(async () => {
    const db = load();
    const result = await fn(db);
    persist(db);
    return result;
  });
  queue = run.catch(() => undefined);
  return run;
}

export function resetDb(): void {
  cache = buildSeed();
  persist(cache);
}
