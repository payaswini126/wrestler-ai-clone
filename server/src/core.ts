import { getDb } from './db.js';
import { CHECKS, PHASES, TECHNIQUES, WORKOUTS, type CheckId, type Phase, type Style, type Technique } from './content.js';
import { analyze, type Points } from './geometry.js';

export class HttpError extends Error { constructor(public status: number, msg: string) { super(msg); } }

const today = () => new Date().toISOString().slice(0, 10);
const daysAgo = (n: number) => new Date(Date.now() - n * 864e5).toISOString().slice(0, 10);
const nowIso = () => new Date().toISOString();

/* ---------- library ---------- */
export function techniques(f: { style?: Style; position?: string; category?: string; level?: number; q?: string }) {
  const q = f.q?.trim().toLowerCase();
  return TECHNIQUES.filter((t) => (!f.style || t.styles.includes(f.style)) && (!f.position || t.position === f.position) && (!f.category || t.category === f.category)
    && (!f.level || t.level === f.level) && (!q || `${t.name} ${t.summary} ${t.cues.join(' ')}`.toLowerCase().includes(q)))
    .map(({ steps: _s, mistakes: _m, ...card }) => card);
}
export function technique(slug: string) {
  const t = TECHNIQUES.find((x) => x.slug === slug);
  if (!t) throw new HttpError(404, 'Technique not found');
  const related = TECHNIQUES.filter((x) => x.slug !== slug && (x.category === t.category || x.position === t.position) && x.styles.some((s) => t.styles.includes(s))).slice(0, 3).map((x) => ({ slug: x.slug, name: x.name, emoji: x.emoji, color: x.color }));
  return { ...t, related, checkName: t.check ? CHECKS.find((c) => c.id === t.check)?.name : null };
}
export const checks = () => CHECKS.map((c) => ({ ...c, drills: c.drills.map((s) => { const t = TECHNIQUES.find((x) => x.slug === s)!; return { slug: t.slug, name: t.name, emoji: t.emoji }; }) }));
export const workouts = () => WORKOUTS;

/* ---------- athlete + seed ---------- */
export function ensureAthlete(ws: string) {
  const db = getDb();
  if (db.prepare('SELECT 1 FROM athletes WHERE ws = ?').get(ws)) return;
  db.prepare('INSERT INTO athletes (ws, name, style, created_at) VALUES (?, ?, ?, ?)').run(ws, 'Guest wrestler', 'folkstyle', nowIso());
  savePlan(ws, { style: 'folkstyle', level: 2, daysPerWeek: 4, phase: 'preseason', focus: 'takedowns' });
  const ins = db.prepare('INSERT INTO sessions (ws, kind, ref, title, minutes, rpe, notes, done_on, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)');
  const seed: [number, string, string, string, number, number, string][] = [
    [9, 'plan', 'mon', 'Takedown day: stance, double leg', 62, 7, 'Shots felt slow at the end.'],
    [8, 'workout', 'lower-strength', 'Lower-body strength', 30, 6, ''],
    [6, 'drill', 'sprawl', 'Sprawl & crossface', 15, 6, '50 sprawls on the whistle.'],
    [4, 'plan', 'thu', 'Scramble day: snap down, sprawl', 58, 8, 'Good go-behinds off the snap.'],
    [2, 'workout', 'mat-circuit', 'Mat circuit', 14, 9, ''],
    [1, 'drill', 'level-change', 'Level change', 10, 5, 'Mirror work.'],
  ];
  for (const [d, kind, ref, title, minutes, rpe, notes] of seed) {
    // plan sessions are tagged with the weekday they were actually done on
    const wd = DAY_KEYS[(new Date(daysAgo(d) + 'T12:00:00Z').getUTCDay() + 6) % 7];
    ins.run(ws, kind, kind === 'plan' ? wd : ref, title, minutes, rpe, notes, daysAgo(d), nowIso());
  }
  const c = CHECKS[0];
  const early = analyze(c, c.sample);
  const later = analyze(c, { ...c.demo, hip: [0.43, 0.49] });
  const rv = db.prepare('INSERT INTO reviews (ws, check_id, score, grade, metrics, points, aspect, notes, markers, source, created_at) VALUES (?, ?, ?, ?, ?, ?, 1, ?, ?, ?, ?)');
  rv.run(ws, c.id, early.score, early.grade, JSON.stringify(early.metrics), JSON.stringify(c.sample), 'First look at my stance: standing way too tall.', JSON.stringify([{ t: 3.2, text: 'Tall between shots' }]), 'sample frame', new Date(Date.now() - 7 * 864e5).toISOString());
  rv.run(ws, c.id, later.score, later.grade, JSON.stringify(later.metrics), JSON.stringify({ ...c.demo, hip: [0.43, 0.49] }), 'After a week of stance-and-motion drills.', '[]', 'sample frame', new Date(Date.now() - 2 * 864e5).toISOString());
}

/* ---------- form check ---------- */
export function runCheck(checkId: CheckId, points: Points, aspect: number) {
  const c = CHECKS.find((x) => x.id === checkId);
  if (!c) throw new HttpError(404, 'Unknown check');
  const result = analyze(c, points, aspect);
  const drills = c.drills.map((s) => TECHNIQUES.find((t) => t.slug === s)!).map((t) => ({ slug: t.slug, name: t.name, emoji: t.emoji, color: t.color }));
  return { ...result, name: c.name, drills };
}
export function saveReview(ws: string, b: { check: CheckId; points: Points; aspect: number; notes?: string; markers?: { t: number; text: string }[]; source: string }) {
  const r = runCheck(b.check, b.points, b.aspect);
  const info = getDb().prepare('INSERT INTO reviews (ws, check_id, score, grade, metrics, points, aspect, notes, markers, source, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)')
    .run(ws, b.check, r.score, r.grade, JSON.stringify(r.metrics), JSON.stringify(b.points), b.aspect, b.notes ?? '', JSON.stringify(b.markers ?? []), b.source, nowIso());
  return { id: Number(info.lastInsertRowid), ...r };
}
type ReviewRow = { id: number; check_id: string; score: number; grade: string; metrics: string; points: string; aspect: number; notes: string; markers: string; source: string; created_at: string };
const toReview = (r: ReviewRow) => ({ id: r.id, check: r.check_id, name: CHECKS.find((c) => c.id === r.check_id)?.name ?? r.check_id, score: r.score, grade: r.grade, metrics: JSON.parse(r.metrics), points: JSON.parse(r.points), aspect: r.aspect, notes: r.notes, markers: JSON.parse(r.markers), source: r.source, createdAt: r.created_at });
export function reviews(ws: string) {
  return (getDb().prepare('SELECT * FROM reviews WHERE ws = ? ORDER BY created_at DESC, id DESC LIMIT 50').all(ws) as ReviewRow[]).map(toReview);
}
export function deleteReview(ws: string, id: number) {
  const r = getDb().prepare('DELETE FROM reviews WHERE ws = ? AND id = ?').run(ws, id);
  if (!r.changes) throw new HttpError(404, 'Review not found');
  return { ok: true };
}

/* ---------- weekly plan ---------- */
export type Focus = 'takedowns' | 'top' | 'bottom' | 'all-round';
export interface PlanConfig { style: Style; level: 1 | 2 | 3; daysPerWeek: 3 | 4 | 5 | 6; phase: Phase; focus: Focus }
const DAY_KEYS = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'] as const;
const DAY_NAMES = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const PATTERN: Record<number, number[]> = { 3: [0, 2, 4], 4: [0, 1, 3, 4], 5: [0, 1, 2, 4, 5], 6: [0, 1, 2, 3, 4, 5] };
const THEMES: Record<Focus, { name: string; positions: string[] }[]> = {
  takedowns: [{ name: 'Takedown day', positions: ['neutral'] }, { name: 'Scramble day', positions: ['neutral'] }, { name: 'Mat work', positions: ['top', 'bottom', 'par-terre'] }],
  top: [{ name: 'Top control', positions: ['top', 'par-terre'] }, { name: 'Takedown day', positions: ['neutral'] }, { name: 'Turns & pins', positions: ['top', 'par-terre'] }],
  bottom: [{ name: 'Escape day', positions: ['bottom', 'par-terre'] }, { name: 'Takedown day', positions: ['neutral'] }, { name: 'Bottom grind', positions: ['bottom'] }],
  'all-round': [{ name: 'Takedown day', positions: ['neutral'] }, { name: 'Mat work', positions: ['top', 'bottom', 'par-terre'] }, { name: 'Scramble day', positions: ['neutral'] }],
};

export function buildWeek(cfg: PlanConfig) {
  const phase = PHASES[cfg.phase];
  const pool = TECHNIQUES.filter((t) => t.styles.includes(cfg.style) && t.level <= cfg.level);
  const train = PATTERN[cfg.daysPerWeek];
  let tIdx = 0;
  return DAY_KEYS.map((key, d) => {
    const n = train.indexOf(d);
    if (n < 0) {
      const mob = WORKOUTS.find((w) => w.id === 'mobility')!;
      return { key, day: DAY_NAMES[d], rest: true, theme: d === 6 ? 'Full rest' : 'Recovery', color: '#EDE9F7', minutes: d === 6 ? 0 : mob.minutes, blocks: d === 6 ? [] : [{ kind: 'workout' as const, ref: mob.id, title: mob.name, minutes: mob.minutes, detail: mob.items.map((i) => `${i.name} ${i.dose}`).join(' · ') }] };
    }
    const theme = THEMES[cfg.focus][n % 3];
    const cand = pool.filter((t) => theme.positions.includes(t.position));
    const list = (cand.length ? cand : pool);
    const picks: Technique[] = [];
    for (let i = 0; picks.length < Math.min(2, list.length) && i < list.length * 2; i++) { const t = list[(tIdx + i) % list.length]; if (!picks.includes(t)) picks.push(t); }
    tIdx += 2;
    const sc = WORKOUTS.find((w) => w.id === phase.sc[n % phase.sc.length])!;
    const liveRounds = Math.max(2, phase.live - (cfg.level === 1 ? 2 : 0));
    const blocks = [
      { kind: 'warmup' as const, ref: null, title: 'Warm-up: stance motion, spin drills, hand fighting', minutes: 12, detail: 'Jog, shuffle, sprawl series, 3 × 30 s hand fighting' },
      ...picks.map((t) => ({ kind: 'drill' as const, ref: t.slug, title: t.name, minutes: t.minutes + 4, detail: `Cues: ${t.cues.join(' · ')}` })),
      { kind: 'live' as const, ref: null, title: `Live goes × ${liveRounds}`, minutes: liveRounds * 3, detail: `${liveRounds} × 2 min goes, 1 min rest, start from ${theme.positions[0].replace('-', ' ')}` },
      { kind: 'workout' as const, ref: sc.id, title: sc.name, minutes: sc.minutes, detail: sc.items.map((i) => `${i.name} ${i.dose}`).join(' · ') },
    ];
    return { key, day: DAY_NAMES[d], rest: false, theme: theme.name, color: picks[0]?.color ?? '#D6F55B', minutes: blocks.reduce((s, b) => s + b.minutes, 0), blocks };
  });
}
export function savePlan(ws: string, cfg: PlanConfig) {
  const week = buildWeek(cfg);
  getDb().prepare('INSERT INTO plans (ws, config, week, created_at) VALUES (?, ?, ?, ?) ON CONFLICT(ws) DO UPDATE SET config = excluded.config, week = excluded.week, created_at = excluded.created_at')
    .run(ws, JSON.stringify(cfg), JSON.stringify(week), nowIso());
  return plan(ws);
}
export function plan(ws: string) {
  const row = getDb().prepare('SELECT config, week, created_at FROM plans WHERE ws = ?').get(ws) as { config: string; week: string; created_at: string } | undefined;
  if (!row) throw new HttpError(404, 'No plan yet');
  const week = JSON.parse(row.week) as ReturnType<typeof buildWeek>;
  const monday = daysAgo((new Date().getUTCDay() + 6) % 7);
  const done = new Set((getDb().prepare("SELECT ref FROM sessions WHERE ws = ? AND kind = 'plan' AND done_on >= ?").all(ws, monday) as { ref: string }[]).map((r) => r.ref));
  const todayKey = DAY_KEYS[(new Date().getUTCDay() + 6) % 7];
  const cfg = JSON.parse(row.config) as PlanConfig;
  return { config: cfg, phaseLabel: PHASES[cfg.phase].label, createdAt: row.created_at, todayKey, week: week.map((d) => ({ ...d, done: done.has(d.key) })),
    totals: { trainingDays: week.filter((d) => !d.rest).length, minutes: week.reduce((s, d) => s + d.minutes, 0), doneThisWeek: week.filter((d) => done.has(d.key)).length } };
}

/* ---------- sessions + progress ---------- */
export function logSession(ws: string, b: { kind: 'plan' | 'drill' | 'workout'; ref?: string; title: string; minutes: number; rpe?: number; notes?: string }) {
  const info = getDb().prepare('INSERT INTO sessions (ws, kind, ref, title, minutes, rpe, notes, done_on, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)')
    .run(ws, b.kind, b.ref ?? null, b.title, b.minutes, b.rpe ?? null, b.notes ?? '', today(), nowIso());
  return { id: Number(info.lastInsertRowid), progress: progress(ws) };
}
export function deleteSession(ws: string, id: number) {
  const r = getDb().prepare('DELETE FROM sessions WHERE ws = ? AND id = ?').run(ws, id);
  if (!r.changes) throw new HttpError(404, 'Session not found');
  return { ok: true };
}
type SessionRow = { id: number; kind: string; ref: string | null; title: string; minutes: number; rpe: number | null; notes: string; done_on: string };
export function progress(ws: string) {
  const db = getDb();
  const rows = db.prepare('SELECT id, kind, ref, title, minutes, rpe, notes, done_on FROM sessions WHERE ws = ? ORDER BY done_on DESC, id DESC').all(ws) as SessionRow[];
  const days = new Set(rows.map((r) => r.done_on));
  let streak = 0; let d = days.has(today()) ? 0 : 1;
  while (days.has(daysAgo(d))) { streak++; d++; }
  const last14 = Array.from({ length: 14 }, (_, i) => { const day = daysAgo(13 - i); return { day, minutes: rows.filter((r) => r.done_on === day).reduce((s, r) => s + r.minutes, 0) }; });
  const byKind = ['plan', 'drill', 'workout'].map((k) => ({ kind: k, minutes: rows.filter((r) => r.kind === k).reduce((s, r) => s + r.minutes, 0) }));
  const rv = reviews(ws).slice().reverse();
  const rpes = rows.filter((r) => r.rpe != null).slice(0, 10);
  return {
    stats: { sessions: rows.length, minutes: rows.reduce((s, r) => s + r.minutes, 0), streak, avgRpe: rpes.length ? Math.round((rpes.reduce((s, r) => s + (r.rpe ?? 0), 0) / rpes.length) * 10) / 10 : null,
      reviews: rv.length, bestScore: rv.length ? Math.max(...rv.map((r) => r.score)) : null, last14Minutes: last14.reduce((s, x) => s + x.minutes, 0) },
    last14, byKind, scoreTrend: rv.map((r) => ({ id: r.id, check: r.check, score: r.score, at: r.createdAt })), recent: rows.slice(0, 12),
  };
}
