import express, { type NextFunction, type Request, type Response } from 'express';
import { z } from 'zod';
import { getDb } from './db.js';
import { HttpError, checks, deleteReview, deleteSession, ensureAthlete, logSession, plan, progress, reviews, runCheck, savePlan, saveReview, technique, techniques, workouts } from './core.js';
import { CHECKS, TECHNIQUES } from './content.js';

const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '32kb' }));

/** Each browser is one athlete (x-workspace header) with its own reviews, plan and session log. */
const ws = (req: Request) => { const h = String(req.header('x-workspace') ?? ''); return /^[a-z0-9-]{6,48}$/i.test(h) ? h.toLowerCase() : 'public'; };
const wrap = (fn: (req: Request, res: Response) => unknown) => (req: Request, res: Response, next: NextFunction) => {
  try { getDb(); ensureAthlete(ws(req)); fn(req, res); } catch (e) { next(e); }
};
const parse = <T>(schema: z.ZodType<T, z.ZodTypeDef, unknown>, body: unknown): T => {
  const p = schema.safeParse(body);
  if (!p.success) throw new HttpError(400, p.error.issues.map((i) => `${i.path.join('.') || 'body'}: ${i.message}`).join('; '));
  return p.data;
};
const id = (req: Request) => { const n = Number(req.params.id); if (!Number.isInteger(n) || n < 1) throw new HttpError(400, 'Bad id'); return n; };

const Pt = z.tuple([z.number().min(-0.2).max(1.2), z.number().min(-0.2).max(1.2)]);
const Points = z.object({ head: Pt, shoulder: Pt, hip: Pt, knee: Pt, ankle: Pt });
const CheckId = z.enum(['stance', 'level-change', 'penetration', 'sprawl']);
const Style = z.enum(['folkstyle', 'freestyle', 'greco']);

app.get('/api/health', (_req, res) => res.json({ ok: true, service: 'matmind-api', storage: 'sqlite', techniques: TECHNIQUES.length, checks: CHECKS.length, time: new Date().toISOString() }));

app.get('/api/techniques', (req, res, next) => {
  try {
    const q = parse(z.object({ style: Style.optional(), position: z.enum(['neutral', 'top', 'bottom', 'par-terre']).optional(), category: z.enum(['takedown', 'defense', 'escape', 'turn', 'throw', 'movement']).optional(), level: z.coerce.number().int().min(1).max(3).optional(), q: z.string().max(60).optional() }), req.query);
    res.json({ techniques: techniques(q) });
  } catch (e) { next(e); }
});
app.get('/api/techniques/:slug', (req, res, next) => { try { res.json(technique(req.params.slug)); } catch (e) { next(e); } });
app.get('/api/checks', (_req, res) => res.json({ checks: checks() }));
app.get('/api/workouts', (_req, res) => res.json({ workouts: workouts() }));

app.post('/api/analyze', (req, res, next) => {
  try { const b = parse(z.object({ check: CheckId, points: Points, aspect: z.number().min(0.3).max(3).default(1) }), req.body); res.json(runCheck(b.check, b.points, b.aspect)); } catch (e) { next(e); }
});
app.get('/api/reviews', wrap((req, res) => res.json({ reviews: reviews(ws(req)) })));
app.post('/api/reviews', wrap((req, res) => {
  const b = parse(z.object({ check: CheckId, points: Points, aspect: z.number().min(0.3).max(3).default(1), notes: z.string().max(600).optional(),
    markers: z.array(z.object({ t: z.number().min(0).max(36000), text: z.string().trim().min(1).max(120) })).max(30).optional(), source: z.string().trim().min(1).max(80).default('sample frame') }), req.body);
  res.status(201).json(saveReview(ws(req), b));
}));
app.delete('/api/reviews/:id', wrap((req, res) => res.json(deleteReview(ws(req), id(req)))));

app.get('/api/plan', wrap((req, res) => res.json(plan(ws(req)))));
app.post('/api/plan', wrap((req, res) => {
  const b = parse(z.object({ style: Style, level: z.union([z.literal(1), z.literal(2), z.literal(3)]), daysPerWeek: z.union([z.literal(3), z.literal(4), z.literal(5), z.literal(6)]),
    phase: z.enum(['offseason', 'preseason', 'inseason']), focus: z.enum(['takedowns', 'top', 'bottom', 'all-round']) }), req.body);
  res.json(savePlan(ws(req), b));
}));

app.get('/api/progress', wrap((req, res) => res.json(progress(ws(req)))));
app.post('/api/sessions', wrap((req, res) => {
  const b = parse(z.object({ kind: z.enum(['plan', 'drill', 'workout']), ref: z.string().max(40).optional(), title: z.string().trim().min(1).max(80), minutes: z.number().int().min(1).max(300),
    rpe: z.number().int().min(1).max(10).optional(), notes: z.string().max(300).optional() }), req.body);
  res.status(201).json(logSession(ws(req), b));
}));
app.delete('/api/sessions/:id', wrap((req, res) => res.json(deleteSession(ws(req), id(req)))));

app.use('/api', (_req, res) => res.status(404).json({ error: 'Not found' }));
// eslint-disable-next-line @typescript-eslint/no-unused-vars
app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  if (err instanceof HttpError) return res.status(err.status).json({ error: err.message });
  if (err instanceof SyntaxError) return res.status(400).json({ error: 'Invalid JSON body' });
  console.error(err);
  res.status(500).json({ error: 'Something went wrong' });
});

export default app;
