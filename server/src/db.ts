import { createRequire } from 'node:module';
import type { DatabaseSync as DatabaseSyncT } from 'node:sqlite';

// Loaded via require so bundlers keep the `node:` prefix of this builtin.
const { DatabaseSync } = createRequire(import.meta.url)('node:sqlite') as typeof import('node:sqlite');

let db: DatabaseSyncT | null = null;

/** Node's built-in SQLite in /tmp (writable on Vercel). Each browser is one athlete with a seeded demo history. */
export function getDb(): DatabaseSyncT {
  if (db) return db;
  db = new DatabaseSync(process.env.SQLITE_FILE || '/tmp/matmind.db');
  db.exec(`
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS athletes (ws TEXT PRIMARY KEY, name TEXT NOT NULL, style TEXT NOT NULL, created_at TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS reviews (id INTEGER PRIMARY KEY AUTOINCREMENT, ws TEXT NOT NULL, check_id TEXT NOT NULL, score INTEGER NOT NULL, grade TEXT NOT NULL,
      metrics TEXT NOT NULL, points TEXT NOT NULL, aspect REAL NOT NULL DEFAULT 1, notes TEXT NOT NULL DEFAULT '', markers TEXT NOT NULL DEFAULT '[]', source TEXT NOT NULL, created_at TEXT NOT NULL);
    CREATE INDEX IF NOT EXISTS reviews_ws ON reviews(ws);
    CREATE TABLE IF NOT EXISTS plans (ws TEXT PRIMARY KEY, config TEXT NOT NULL, week TEXT NOT NULL, created_at TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS sessions (id INTEGER PRIMARY KEY AUTOINCREMENT, ws TEXT NOT NULL, kind TEXT NOT NULL, ref TEXT, title TEXT NOT NULL,
      minutes INTEGER NOT NULL, rpe INTEGER, notes TEXT NOT NULL DEFAULT '', done_on TEXT NOT NULL, created_at TEXT NOT NULL);
    CREATE INDEX IF NOT EXISTS sessions_ws ON sessions(ws, done_on);
  `);
  return db;
}
