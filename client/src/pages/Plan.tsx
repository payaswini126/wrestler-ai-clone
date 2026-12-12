import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { api, LEVELS, STYLE_LABEL, type Day, type Plan, type PlanConfig } from '../api';
import { Footer } from '../components/Footer';
import { prefersReducedMotion, withViewTransition } from '../motion';

const KIND_ICON = { warmup: '🔥', drill: '🎯', live: '🤼', workout: '🏋️' } as const;
type Opt<K extends keyof PlanConfig> = [PlanConfig[K], string][];
const OPTS: { key: keyof PlanConfig; label: string; opts: Opt<keyof PlanConfig> }[] = [
  { key: 'style', label: 'Style', opts: [['folkstyle', 'Folkstyle'], ['freestyle', 'Freestyle'], ['greco', 'Greco']] },
  { key: 'level', label: 'Level', opts: [[1, 'Rookie'], [2, 'Varsity'], [3, 'Elite']] },
  { key: 'daysPerWeek', label: 'Days a week', opts: [[3, '3'], [4, '4'], [5, '5'], [6, '6']] },
  { key: 'phase', label: 'Season', opts: [['offseason', 'Off'], ['preseason', 'Pre'], ['inseason', 'In-season']] },
  { key: 'focus', label: 'Focus', opts: [['takedowns', 'Takedowns'], ['top', 'Top'], ['bottom', 'Bottom'], ['all-round', 'All-round']] },
];

/** Interval round timer (work/rest) for live goes and conditioning. */
function RoundTimer({ work = 120, rest = 60, rounds = 3 }: { work?: number; rest?: number; rounds?: number }) {
  const [state, setState] = useState({ round: 1, phase: 'work' as 'work' | 'rest' | 'done', left: work });
  const [on, setOn] = useState(false);
  useEffect(() => { setState({ round: 1, phase: 'work', left: work }); setOn(false); }, [work, rest, rounds]);
  useEffect(() => {
    if (!on) return;
    const id = setInterval(() => setState((s) => {
      if (s.phase === 'done') return s;
      if (s.left > 1) return { ...s, left: s.left - 1 };
      if (s.phase === 'work') return s.round >= rounds ? { ...s, phase: 'done', left: 0 } : { ...s, phase: 'rest', left: rest };
      return { round: s.round + 1, phase: 'work', left: work };
    }), 1000);
    return () => clearInterval(id);
  }, [on, work, rest, rounds]);
  useEffect(() => { if (state.phase === 'done') setOn(false); }, [state.phase]);
  return (
    <div className={`rtimer rtimer--${state.phase}`}>
      <p className="mono">{state.phase === 'done' ? 'All rounds done' : `Round ${state.round}/${rounds} · ${state.phase === 'work' ? 'WRESTLE' : 'REST'}`}</p>
      <p className="rtimer__num mono" aria-live="off">{Math.floor(state.left / 60)}:{String(state.left % 60).padStart(2, '0')}</p>
      <div className="rtimer__btns">
        <button className="btn btn--ink btn--sm" onClick={() => setOn((o) => !o)} disabled={state.phase === 'done'}>{on ? 'Pause' : 'Start'}</button>
        <button className="btn btn--ghost btn--sm" onClick={() => { setOn(false); setState({ round: 1, phase: 'work', left: work }); }}>Reset</button>
      </div>
    </div>
  );
}

export function PlanPage() {
  const [plan, setPlan] = useState<Plan | null>(null);
  const [cfg, setCfg] = useState<PlanConfig | null>(null);
  const [open, setOpen] = useState<Day | null>(null);
  const [rpe, setRpe] = useState(7); const [mins, setMins] = useState(60); const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false); const [err, setErr] = useState(''); const [msg, setMsg] = useState('');
  const reduce = prefersReducedMotion();
  useEffect(() => { api<Plan>('/api/plan').then((p) => { setPlan(p); setCfg(p.config); }).catch((e) => setErr(e.message)); }, []);
  useEffect(() => {
    if (!open) return;
    setMins(open.minutes); setNote(''); setRpe(7);
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(null); };
    window.addEventListener('keydown', esc); return () => window.removeEventListener('keydown', esc);
  }, [open]);

  const generate = async () => {
    if (!cfg) return; setBusy(true);
    try { const p = await api<Plan>('/api/plan', { json: cfg }); withViewTransition(() => setPlan(p)); setMsg('New week built'); setTimeout(() => setMsg(''), 2200); } catch (e) { setErr((e as Error).message); } finally { setBusy(false); }
  };
  const complete = async () => {
    if (!open) return;
    await api('/api/sessions', { json: { kind: 'plan', ref: open.key, title: `${open.theme}: ${open.blocks.filter((b) => b.kind === 'drill').map((b) => b.title).join(', ') || 'recovery'}`.slice(0, 80), minutes: Math.max(1, mins), rpe, notes: note.trim() || undefined } });
    const p = await api<Plan>('/api/plan'); setPlan(p); setOpen(null); setMsg(`${open.day} logged. Nice work.`); setTimeout(() => setMsg(''), 2600);
  };
  const live = open?.blocks.find((b) => b.kind === 'live');
  const liveRounds = live ? Number(live.title.match(/\d+/)?.[0] ?? 3) : 3;

  return (
    <main id="main" className="page">
      <header className="page__head wrap">
        <p className="eyebrow mono">{plan ? `${STYLE_LABEL[plan.config.style]} · ${LEVELS[plan.config.level]} · ${plan.phaseLabel}` : 'Weekly plan'}</p>
        <h1 className="h1">Your week on the mat</h1>
        <p className="muted">Tune the five dials, build a week, then open any day for the session, a round timer and a one-tap log.</p>
      </header>

      {cfg && (
        <section className="wrap dials" aria-label="Plan settings">
          {OPTS.map((o) => (
            <div key={o.key} className="dial">
              <p className="mono small" id={`d-${o.key}`}>{o.label}</p>
              <div className="pilltoggle pilltoggle--sm" role="group" aria-labelledby={`d-${o.key}`}>
                {o.opts.map(([v, l]) => <button key={String(v)} aria-pressed={cfg[o.key] === v} className={cfg[o.key] === v ? 'is-on' : ''} onClick={() => setCfg({ ...cfg, [o.key]: v } as PlanConfig)}>{l}</button>)}
              </div>
            </div>
          ))}
          <button className="btn btn--lime btn--big" onClick={generate} disabled={busy}>{busy ? 'Building…' : 'Build my week'}</button>
        </section>
      )}
      {err && <p className="wrap error" role="alert">{err}</p>}

      {plan && (
        <section className="wrap" aria-label="This week">
          <ul className="kpis">
            <li className="tile--lime"><b>{plan.totals.trainingDays}</b><span>training days</span></li>
            <li className="tile--pink"><b>{Math.round(plan.totals.minutes / 6) / 10} h</b><span>planned</span></li>
            <li className="tile--sun"><b>{plan.totals.doneThisWeek}/{plan.totals.trainingDays}</b><span>done this week</span></li>
          </ul>
          <ul className="week">
            {plan.week.map((d) => (
              <li key={d.key}>
                <motion.button layoutId={reduce ? undefined : `day-${d.key}`} className={`daycard ${d.rest ? 'daycard--rest' : ''} ${d.key === plan.todayKey ? 'is-today' : ''}`} style={{ background: d.rest ? '#EDE9F7' : d.color }} onClick={() => setOpen(d)}>
                  <span className="daycard__day mono">{d.day.slice(0, 3)}{d.key === plan.todayKey ? ' · today' : ''}</span>
                  <span className="daycard__theme">{d.theme}</span>
                  <span className="daycard__list">{d.blocks.filter((b) => b.kind === 'drill' || (d.rest && b.kind === 'workout')).map((b) => b.title).join(' · ') || 'Sleep, eat, hydrate'}</span>
                  <span className="daycard__min mono">{d.minutes ? `${d.minutes} min` : 'off'}</span>
                  {d.done && <span className="daycard__done">✓ done</span>}
                </motion.button>
              </li>
            ))}
          </ul>
        </section>
      )}

      <AnimatePresence>
        {open && (
          <motion.div className="dialog-back" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(null)}>
            <motion.div layoutId={reduce ? undefined : `day-${open.key}`} className="dialog" role="dialog" aria-modal="true" aria-labelledby="dlg-h" onClick={(e) => e.stopPropagation()} style={{ background: '#FFFDF8' }}>
              <div className="dialog__head" style={{ background: open.rest ? '#EDE9F7' : open.color }}>
                <p className="mono">{open.day} · {open.minutes} min</p>
                <h2 id="dlg-h" className="h2">{open.theme}</h2>
                <button className="dialog__x" onClick={() => setOpen(null)} aria-label="Close session" autoFocus>×</button>
              </div>
              <div className="dialog__body">
                {open.blocks.length === 0 ? <p>Full rest day. Sleep at least eight hours and keep your weight steady.</p> : (
                  <ol className="blocks">
                    {open.blocks.map((b, i) => (
                      <li key={i}>
                        <span className="blocks__icon" aria-hidden="true">{KIND_ICON[b.kind]}</span>
                        <div><p className="blocks__title">{b.ref && b.kind === 'drill' ? <Link to={`/drills/${b.ref}`}>{b.title}</Link> : b.title} <span className="mono small">{b.minutes} min</span></p><p className="small muted">{b.detail}</p></div>
                      </li>
                    ))}
                  </ol>
                )}
                {live && <RoundTimer work={120} rest={60} rounds={liveRounds} />}
                <div className="complete">
                  <label className="field"><span className="mono small">Minutes</span><input type="number" min={1} max={300} value={mins} onChange={(e) => setMins(Number(e.target.value))} /></label>
                  <label className="field field--grow"><span className="mono small">Effort (RPE) {rpe}/10</span><input type="range" min={1} max={10} value={rpe} onChange={(e) => setRpe(Number(e.target.value))} /></label>
                  <label className="field field--full"><span className="mono small">Note</span><input value={note} onChange={(e) => setNote(e.target.value)} maxLength={300} placeholder="What clicked today?" /></label>
                  <button className="btn btn--ink btn--block" onClick={complete}>{open.done ? 'Log again' : 'Complete session'}</button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      <AnimatePresence>{msg && <motion.p className="toast" role="status" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }}>{msg}</motion.p>}</AnimatePresence>
      <Footer />
    </main>
  );
}
