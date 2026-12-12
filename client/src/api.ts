const KEY = 'matmind-athlete';

export function workspaceId(): string {
  let id = '';
  try { id = localStorage.getItem(KEY) ?? ''; } catch { /* private mode */ }
  if (!/^[a-z0-9-]{6,48}$/.test(id)) { id = `ath-${Math.random().toString(36).slice(2, 10)}${Date.now().toString(36)}`; try { localStorage.setItem(KEY, id); } catch { /* ignore */ } }
  return id;
}

export async function api<T>(path: string, init: RequestInit & { json?: unknown } = {}): Promise<T> {
  const { json, headers, ...rest } = init;
  const res = await fetch(path, {
    ...rest, method: init.method ?? (json !== undefined ? 'POST' : 'GET'),
    headers: { 'x-workspace': workspaceId(), ...(json !== undefined ? { 'content-type': 'application/json' } : {}), ...headers },
    body: json !== undefined ? JSON.stringify(json) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error((data as { error?: string }).error ?? `Request failed (${res.status})`);
  return data as T;
}

export type KP = 'head' | 'shoulder' | 'hip' | 'knee' | 'ankle';
export type Pts = Record<KP, [number, number]>;
export const KPS: KP[] = ['head', 'shoulder', 'hip', 'knee', 'ankle'];
export type CheckId = 'stance' | 'level-change' | 'penetration' | 'sprawl';
export interface Rule { metric: string; label: string; ideal: [number, number]; ok: [number, number]; unit: string; weight: number }
export interface Check { id: CheckId; name: string; emoji: string; color: string; brief: string; rules: Rule[]; drills: { slug: string; name: string; emoji: string }[]; demo: Pts; sample: Pts }
export interface MetricResult { metric: string; label: string; value: number; unit: string; ideal: [number, number]; verdict: 'good' | 'ok' | 'fix'; points: number; max: number; cue: string }
export interface Analysis { check: CheckId; name: string; score: number; grade: string; metrics: MetricResult[]; focus: MetricResult | null; drills: { slug: string; name: string; emoji: string; color: string }[] }
export interface Review { id: number; check: CheckId; name: string; score: number; grade: string; metrics: MetricResult[]; points: Pts; aspect: number; notes: string; markers: { t: number; text: string }[]; source: string; createdAt: string }
export interface TechCard { slug: string; name: string; styles: string[]; position: string; category: string; level: number; minutes: number; color: string; emoji: string; summary: string; cues: string[]; check?: CheckId }
export interface Technique extends TechCard { steps: string[]; mistakes: string[]; related: { slug: string; name: string; emoji: string; color: string }[]; checkName: string | null }
export interface Block { kind: 'warmup' | 'drill' | 'live' | 'workout'; ref: string | null; title: string; minutes: number; detail: string }
export interface Day { key: string; day: string; rest: boolean; theme: string; color: string; minutes: number; blocks: Block[]; done: boolean }
export interface PlanConfig { style: 'folkstyle' | 'freestyle' | 'greco'; level: 1 | 2 | 3; daysPerWeek: 3 | 4 | 5 | 6; phase: 'offseason' | 'preseason' | 'inseason'; focus: 'takedowns' | 'top' | 'bottom' | 'all-round' }
export interface Plan { config: PlanConfig; phaseLabel: string; createdAt: string; todayKey: string; week: Day[]; totals: { trainingDays: number; minutes: number; doneThisWeek: number } }
export interface Session { id: number; kind: string; ref: string | null; title: string; minutes: number; rpe: number | null; notes: string; done_on: string }
export interface Progress {
  stats: { sessions: number; minutes: number; streak: number; avgRpe: number | null; reviews: number; bestScore: number | null; last14Minutes: number };
  last14: { day: string; minutes: number }[]; byKind: { kind: string; minutes: number }[]; scoreTrend: { id: number; check: string; score: number; at: string }[]; recent: Session[];
}

export const LEVELS = ['', 'Rookie', 'Varsity', 'Elite'];
export const STYLE_LABEL: Record<string, string> = { folkstyle: 'Folkstyle', freestyle: 'Freestyle', greco: 'Greco-Roman' };
export const fmtTime = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

/** Derived limbs so a 5-point side-view skeleton still looks like a whole athlete. */
export function limbs(p: Pts) {
  const dir = Math.sign(p.head[0] - p.hip[0]) || 1;
  const thigh = Math.hypot(p.knee[0] - p.hip[0], p.knee[1] - p.hip[1]);
  const elbow: [number, number] = [p.shoulder[0] + dir * thigh * 0.35, p.shoulder[1] + thigh * 0.55];
  const hand: [number, number] = [elbow[0] + dir * thigh * 0.5, elbow[1] + thigh * 0.05];
  const rKnee: [number, number] = [p.knee[0] - dir * thigh * 0.55, p.knee[1] + thigh * 0.12];
  const rAnkle: [number, number] = [p.ankle[0] - dir * thigh * 0.9, p.ankle[1]];
  return { dir, thigh, elbow, hand, rKnee, rAnkle };
}
