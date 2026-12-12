import type { Check, KP, Metric, Rule } from './content.js';

export type Points = Record<KP, [number, number]>;
const sub = (a: [number, number], b: [number, number]) => [a[0] - b[0], a[1] - b[1]] as const;
const len = (v: readonly [number, number]) => Math.hypot(v[0], v[1]);
const deg = (r: number) => (r * 180) / Math.PI;

/** Interior angle at b (degrees) formed by a-b-c. */
export function angleAt(a: [number, number], b: [number, number], c: [number, number]) {
  const u = sub(a, b), v = sub(c, b);
  const d = len(u) * len(v);
  if (d === 0) return 0;
  return deg(Math.acos(Math.max(-1, Math.min(1, (u[0] * v[0] + u[1] * v[1]) / d))));
}

/** Converts normalised frame points (0..1) into an aspect-correct space, then measures the five metrics. */
export function measure(raw: Points, aspect = 1): Record<Metric, number> {
  const p = Object.fromEntries(Object.entries(raw).map(([k, [x, y]]) => [k, [x * aspect, y] as [number, number]])) as Points;
  const dir = Math.sign(p.head[0] - p.hip[0]) || 1; // which way the athlete faces
  const leg = len(sub(p.hip, p.knee)) + len(sub(p.knee, p.ankle)) || 1;
  const t = sub(p.shoulder, p.hip);
  return {
    knee: angleAt(p.hip, p.knee, p.ankle),
    hip: angleAt(p.shoulder, p.hip, p.knee),
    torso: deg(Math.atan2(Math.abs(t[0]), -t[1])),
    headOverKnee: ((p.head[0] - p.knee[0]) * dir) / leg,
    hipHeight: Math.max(0, (p.ankle[1] - p.hip[1]) / leg),
  };
}

export type Verdict = 'good' | 'ok' | 'fix';
export interface MetricResult { metric: Metric; label: string; value: number; unit: string; ideal: [number, number]; verdict: Verdict; points: number; max: number; cue: string }

/** Full points inside the ideal range, a linear fade to half points at the edge of the ok range, then down to zero. */
export function scoreRule(rule: Rule, value: number): MetricResult {
  const [i0, i1] = rule.ideal, [o0, o1] = rule.ok;
  let k: number; let verdict: Verdict;
  if (value >= i0 && value <= i1) { k = 1; verdict = 'good'; }
  else if (value >= o0 && value <= o1) {
    const span = value < i0 ? i0 - o0 : o1 - i1; const off = value < i0 ? i0 - value : value - i1;
    k = 1 - 0.5 * (off / (span || 1)); verdict = 'ok';
  } else {
    const span = (o1 - o0) / 2 || 1; const off = value < o0 ? o0 - value : value - o1;
    k = Math.max(0, 0.5 - 0.5 * (off / span)); verdict = 'fix';
  }
  const cue = verdict === 'good' ? rule.good : value < i0 ? rule.low : rule.high;
  const round = rule.unit === '°' ? Math.round(value) : Math.round(value * 100) / 100;
  return { metric: rule.metric, label: rule.label, value: round, unit: rule.unit, ideal: rule.ideal, verdict, points: Math.round(k * rule.weight * 100) / 100, max: rule.weight, cue };
}

export function analyze(check: Check, pts: Points, aspect = 1) {
  const m = measure(pts, aspect);
  const metrics = check.rules.map((r) => scoreRule(r, m[r.metric]));
  const total = metrics.reduce((s, r) => s + r.max, 0);
  const got = metrics.reduce((s, r) => s + r.points, 0);
  const score = Math.round((got / total) * 100);
  const grade = score >= 90 ? 'Match-ready' : score >= 75 ? 'Solid' : score >= 55 ? 'Getting there' : 'Rebuild it';
  const focus = [...metrics].sort((a, b) => a.points / a.max - b.points / b.max)[0];
  return { check: check.id, score, grade, metrics, focus: focus.verdict === 'good' ? null : focus };
}
