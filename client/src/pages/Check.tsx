import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent as RPointerEvent } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { api, fmtTime, KPS, type Analysis, type Check, type CheckId, type KP, type MetricResult, type Pts, type Review } from '../api';
import { PoseFigure } from '../components/PoseFigure';
import { Gauge } from '../components/Fancy';
import { Footer } from '../components/Footer';
import { withViewTransition } from '../motion';

const LABEL: Record<KP, string> = { head: 'Head', shoulder: 'Shoulder', hip: 'Hip', knee: 'Knee', ankle: 'Ankle' };
const ang = (a: number[], b: number[], c: number[]) => {
  const u = [a[0] - b[0], a[1] - b[1]], v = [c[0] - b[0], c[1] - b[1]];
  return Math.round((Math.acos(Math.max(-1, Math.min(1, (u[0] * v[0] + u[1] * v[1]) / (Math.hypot(...u) * Math.hypot(...v) || 1)))) * 180) / Math.PI);
};
const legLen = (p: Pts, a: number) => Math.hypot((p.hip[0] - p.knee[0]) * a, p.hip[1] - p.knee[1]) + Math.hypot((p.knee[0] - p.ankle[0]) * a, p.knee[1] - p.ankle[1]);
/** Ghost of the coach pose, anchored at the athlete's ankle and scaled to their leg length. */
function alignGhost(ideal: Pts, user: Pts, aspect: number): Pts {
  const k = legLen(user, aspect) / (legLen(ideal, 1) || 1);
  const dir = Math.sign(user.head[0] - user.hip[0]) || 1;
  return Object.fromEntries(KPS.map((n) => [n, [user.ankle[0] + (dir * (ideal[n][0] - ideal.ankle[0]) * k) / aspect, user.ankle[1] + (ideal[n][1] - ideal.ankle[1]) * k]])) as Pts;
}

/** The coach pose as a starting template on a frame of a given aspect ratio. */
const fitTemplate = (demo: Pts, a: number) => Object.fromEntries(KPS.map((k) => [k, [0.5 + (demo[k][0] - 0.5) / a, demo[k][1]]])) as Pts;

function MetricRow({ m }: { m: MetricResult }) {
  const lo = Math.min(m.ideal[0], m.value) - (m.ideal[1] - m.ideal[0]) * 0.8, hi = Math.max(m.ideal[1], m.value) + (m.ideal[1] - m.ideal[0]) * 0.8;
  const pct = (v: number) => `${((v - lo) / (hi - lo || 1)) * 100}%`;
  const fmt = (v: number) => (m.unit === '°' ? `${v}°` : v.toFixed(2));
  return (
    <li className={`metric metric--${m.verdict}`}>
      <div className="metric__top"><span>{m.label}</span><b className="mono">{fmt(m.value)}</b><span className={`chip chip--${m.verdict}`}>{m.verdict === 'fix' ? 'fix' : m.verdict}</span></div>
      <div className="metric__bar" aria-hidden="true">
        <span className="metric__ideal" style={{ left: pct(m.ideal[0]), width: `calc(${pct(m.ideal[1])} - ${pct(m.ideal[0])})` }} />
        <span className="metric__dot" style={{ left: pct(m.value) }} />
      </div>
      <p className="metric__cue">{m.cue} <span className="sr-only">Ideal range {fmt(m.ideal[0])} to {fmt(m.ideal[1])}.</span></p>
    </li>
  );
}

export function CheckPage() {
  const [checks, setChecks] = useState<Check[]>([]);
  const [checkId, setCheckId] = useState<CheckId>('stance');
  const [source, setSource] = useState<'sample' | 'video'>('sample');
  const [video, setVideo] = useState<{ url: string; name: string } | null>(null);
  const [aspect, setAspect] = useState(1);
  const [pts, setPts] = useState<Pts | null>(null);
  const [ghost, setGhost] = useState(true);
  const [result, setResult] = useState<Analysis | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [notes, setNotes] = useState('');
  const [markers, setMarkers] = useState<{ t: number; text: string }[]>([]);
  const [markerText, setMarkerText] = useState('');
  const [time, setTime] = useState(0); const [dur, setDur] = useState(0); const [playing, setPlaying] = useState(false);
  const [toast, setToast] = useState(''); const [err, setErr] = useState('');
  const vid = useRef<HTMLVideoElement>(null); const svg = useRef<SVGSVGElement>(null); const drag = useRef<KP | null>(null);
  const check = checks.find((c) => c.id === checkId);

  useEffect(() => {
    api<{ checks: Check[] }>('/api/checks').then((r) => { setChecks(r.checks); setPts(r.checks[0].sample); }).catch((e) => setErr(e.message));
    api<{ reviews: Review[] }>('/api/reviews').then((r) => setReviews(r.reviews)).catch(() => {});
  }, []);
  useEffect(() => () => { if (video) URL.revokeObjectURL(video.url); }, [video]);

  // live analysis (debounced) whenever the marks change
  useEffect(() => {
    if (!pts) return;
    const t = setTimeout(() => { api<Analysis>('/api/analyze', { json: { check: checkId, points: pts, aspect } }).then(setResult).catch((e) => setErr(e.message)); }, 180);
    return () => clearTimeout(t);
  }, [pts, checkId, aspect]);

  const pickCheck = (id: CheckId) => withViewTransition(() => {
    setCheckId(id); const c = checks.find((x) => x.id === id);
    if (c) setPts(source === 'sample' ? c.sample : fitTemplate(c.demo, aspect));
  });
  const chooseSample = () => { setSource('sample'); setAspect(1); if (check) setPts(check.sample); setMarkers([]); };
  const onFile = (f: File | undefined) => {
    if (!f) return;
    if (!f.type.startsWith('video/')) { setErr('Pick a video file (mp4, mov or webm).'); return; }
    setErr(''); setVideo({ url: URL.createObjectURL(f), name: f.name.slice(0, 80) }); setSource('video'); setMarkers([]);
  };
  const onMeta = () => {
    const v = vid.current; if (!v) return;
    const a = v.videoWidth && v.videoHeight ? v.videoWidth / v.videoHeight : 1;
    setAspect(Math.max(0.3, Math.min(3, a))); setDur(v.duration || 0);
    if (check) setPts(fitTemplate(check.demo, a));
  };

  const toLocal = (e: RPointerEvent) => { const r = svg.current!.getBoundingClientRect(); return [Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)), Math.max(0, Math.min(1, (e.clientY - r.top) / r.height))] as [number, number]; };
  const onMove = (e: RPointerEvent) => { const k = drag.current; if (!k || !pts) return; const p = toLocal(e); setPts({ ...pts, [k]: p }); };
  const onKey = (k: KP) => (e: KeyboardEvent) => {
    if (!pts) return; const step = e.shiftKey ? 0.03 : 0.006;
    const d: Record<string, [number, number]> = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
    if (!d[e.key]) return; e.preventDefault();
    setPts({ ...pts, [k]: [Math.max(0, Math.min(1, pts[k][0] + d[e.key][0])), Math.max(0, Math.min(1, pts[k][1] + d[e.key][1]))] });
  };

  const seek = (t: number) => { const v = vid.current; if (v) { v.currentTime = Math.max(0, Math.min(dur, t)); setTime(v.currentTime); } };
  const togglePlay = () => { const v = vid.current; if (!v) return; if (v.paused) { v.play(); setPlaying(true); } else { v.pause(); setPlaying(false); } };
  const addMarker = () => { const text = markerText.trim() || `${check?.name ?? 'Rep'} at ${fmtTime(time)}`; setMarkers((m) => [...m, { t: Math.round(time * 10) / 10, text: text.slice(0, 120) }].sort((a, b) => a.t - b.t)); setMarkerText(''); };

  const save = async () => {
    if (!pts) return;
    try {
      await api('/api/reviews', { json: { check: checkId, points: pts, aspect, notes: notes.trim() || undefined, markers, source: source === 'video' && video ? video.name : 'sample frame' } });
      const r = await api<{ reviews: Review[] }>('/api/reviews'); setReviews(r.reviews); setNotes(''); flash('Saved to your review history');
    } catch (e) { setErr((e as Error).message); }
  };
  const remove = async (id: number) => { await api(`/api/reviews/${id}`, { method: 'DELETE' }); setReviews((r) => r.filter((x) => x.id !== id)); flash('Review deleted'); };
  const load = (r: Review) => withViewTransition(() => { setCheckId(r.check); setSource('sample'); setAspect(1); setPts(r.points); setMarkers(r.markers); flash(`Loaded “${r.name}” marks from ${new Date(r.createdAt).toLocaleDateString()}`); });
  const flash = useCallback((m: string) => { setToast(m); setTimeout(() => setToast(''), 2600); }, []);

  const ghostPts = useMemo(() => (check && pts ? alignGhost(check.demo, pts, aspect) : null), [check, pts, aspect]);
  const W = 1000 * aspect;
  const X = (p: [number, number]) => p[0] * W, Y = (p: [number, number]) => p[1] * 1000;

  return (
    <main id="main" className="page">
      <header className="page__head wrap">
        <p className="eyebrow mono">Form check · side view · 5 joints</p>
        <h1 className="h1">Form check</h1>
        <p className="muted">Pick a position, load your own clip or use the sample frame, then drag the five lime joints onto the athlete. Scores update as you drag. Your video never leaves this browser.</p>
      </header>

      <div className="wrap">
        <div className="pilltoggle pilltoggle--wide" role="tablist" aria-label="Position to check">
          {checks.map((c) => <button key={c.id} role="tab" aria-selected={checkId === c.id} className={checkId === c.id ? 'is-on' : ''} onClick={() => pickCheck(c.id)}><span aria-hidden="true">{c.emoji}</span> {c.name}</button>)}
        </div>
        {check && <p className="brief mono">{check.brief}</p>}
        {err && <p className="error" role="alert">{err}</p>}
      </div>

      <section className="checkgrid wrap">
        <div className="stagecol">
          <div className="stagebar">
            <div className="seg" role="group" aria-label="Frame source">
              <button className={source === 'sample' ? 'is-on' : ''} aria-pressed={source === 'sample'} onClick={chooseSample}>Sample frame</button>
              <label className={`seg__file ${source === 'video' ? 'is-on' : ''}`}>
                {video ? 'Change clip' : 'Load my clip'}
                <input type="file" accept="video/*" className="sr-only" onChange={(e) => onFile(e.target.files?.[0])} />
              </label>
              {video && source !== 'video' && <button onClick={() => setSource('video')}>Back to {video.name.slice(0, 16)}</button>}
            </div>
            <label className="switch"><input type="checkbox" checked={ghost} onChange={(e) => setGhost(e.target.checked)} /> <span>Coach ghost</span></label>
          </div>

          <div className="stage" style={{ aspectRatio: `${aspect}` }}>
            {source === 'video' && video ? (
              <video ref={vid} src={video.url} className="stage__media" playsInline muted onLoadedMetadata={onMeta} onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)} onEnded={() => setPlaying(false)} aria-label={`Your clip ${video.name}`} />
            ) : (
              <svg viewBox="0 0 1000 1000" className="stage__media" role="img" aria-label={`Sample frame: illustrated wrestler in a ${check?.name ?? ''} with typical beginner mistakes`}>
                {check && <PoseFigure p={check.sample} />}
              </svg>
            )}
            {pts && (
              <svg ref={svg} viewBox={`0 0 ${W} 1000`} className="stage__overlay" onPointerMove={onMove} onPointerUp={() => { drag.current = null; }} onPointerLeave={() => { drag.current = null; }} aria-label="Joint markers" role="group">
                {ghost && ghostPts && <polyline points={KPS.map((k) => `${X(ghostPts[k])},${Y(ghostPts[k])}`).join(' ')} fill="none" stroke="#16132B" strokeWidth="5" strokeDasharray="12 10" strokeLinecap="round" opacity="0.75" />}
                <polyline points={KPS.map((k) => `${X(pts[k])},${Y(pts[k])}`).join(' ')} fill="none" stroke="#D6F55B" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
                <polyline points={KPS.map((k) => `${X(pts[k])},${Y(pts[k])}`).join(' ')} fill="none" stroke="#16132B" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                <text x={X(pts.knee) + 26} y={Y(pts.knee) + 8} className="stage__angle">{ang([X(pts.hip), Y(pts.hip)], [X(pts.knee), Y(pts.knee)], [X(pts.ankle), Y(pts.ankle)])}°</text>
                <text x={X(pts.hip) - 110} y={Y(pts.hip) + 8} className="stage__angle">{ang([X(pts.shoulder), Y(pts.shoulder)], [X(pts.hip), Y(pts.hip)], [X(pts.knee), Y(pts.knee)])}°</text>
                {KPS.map((k) => (
                  <g key={k} className="handle" tabIndex={0} role="button" aria-label={`${LABEL[k]} marker at ${Math.round(pts[k][0] * 100)}% across, ${Math.round(pts[k][1] * 100)}% down. Use arrow keys to move.`}
                    onKeyDown={onKey(k)} onPointerDown={(e) => { e.preventDefault(); drag.current = k; (e.currentTarget.ownerSVGElement as SVGSVGElement).setPointerCapture(e.pointerId); }}>
                    <circle cx={X(pts[k])} cy={Y(pts[k])} r="34" fill="transparent" />
                    <circle cx={X(pts[k])} cy={Y(pts[k])} r="15" className="handle__dot" />
                    <text x={X(pts[k]) + 22} y={Y(pts[k]) - 18} className="handle__label">{LABEL[k].toUpperCase()}</text>
                  </g>
                ))}
              </svg>
            )}
          </div>

          {source === 'video' && video && (
            <div className="vcontrols">
              <button className="btn btn--ink btn--sm" onClick={togglePlay} aria-label={playing ? 'Pause' : 'Play'}>{playing ? '❚❚' : '▶'}</button>
              <button className="btn btn--ghost btn--sm" onClick={() => seek(time - 1 / 30)} aria-label="Back one frame">−1f</button>
              <input type="range" min={0} max={dur || 0} step={0.01} value={time} onChange={(e) => seek(Number(e.target.value))} aria-label="Scrub through the clip" />
              <button className="btn btn--ghost btn--sm" onClick={() => seek(time + 1 / 30)} aria-label="Forward one frame">+1f</button>
              <span className="mono">{fmtTime(time)} / {fmtTime(dur)}</span>
            </div>
          )}
          <div className="markers">
            <div className="markers__add">
              <label className="sr-only" htmlFor="mk">Marker note</label>
              <input id="mk" value={markerText} onChange={(e) => setMarkerText(e.target.value)} placeholder={source === 'video' ? 'Note for this moment, e.g. "head dropped"' : 'Note, e.g. "standing tall"'} maxLength={120} />
              <button className="btn btn--sun btn--sm" onClick={addMarker}>+ Marker at {fmtTime(time)}</button>
            </div>
            {markers.length > 0 && <ul className="markers__list">{markers.map((m, i) => (
              <li key={i}><button onClick={() => seek(m.t)} className="markerchip"><b className="mono">{fmtTime(m.t)}</b> {m.text}</button><button className="x" aria-label={`Remove marker ${m.text}`} onClick={() => setMarkers((ms) => ms.filter((_, j) => j !== i))}>×</button></li>
            ))}</ul>}
          </div>
        </div>

        <aside className="resultcol" aria-live="polite">
          {result ? (
            <div className="result">
              <div className="result__top">
                <Gauge score={result.score} />
                <div><p className="eyebrow mono">{result.name}</p><p className="result__grade">{result.grade}</p></div>
              </div>
              {result.focus && <div className="focus"><p className="mono">Fix this first</p><p>{result.focus.cue}</p></div>}
              <ul className="metrics">{result.metrics.map((m) => <MetricRow key={m.metric} m={m} />)}</ul>
              <p className="mono small">Drill the fix</p>
              <ul className="drillchips">{result.drills.map((d) => <li key={d.slug}><Link to={`/drills/${d.slug}`} style={{ background: d.color }}><span aria-hidden="true">{d.emoji}</span> {d.name}</Link></li>)}</ul>
              <label className="sr-only" htmlFor="nt">Notes for this review</label>
              <textarea id="nt" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Notes for future you (optional)" maxLength={600} rows={2} />
              <button className="btn btn--ink btn--block" onClick={save}>Save review</button>
            </div>
          ) : <div className="result result--empty">Loading the coach model…</div>}
        </aside>
      </section>

      <section className="wrap history" aria-labelledby="hist-h">
        <h2 id="hist-h" className="h2">Review history</h2>
        {reviews.length === 0 ? <p className="muted">No reviews yet. Save one above.</p> : (
          <ul className="history__list">
            <AnimatePresence initial={false}>
              {reviews.map((r) => (
                <motion.li key={r.id} layout initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95 }} className="hcard">
                  <span className={`hcard__score ${r.score >= 75 ? 'is-good' : r.score >= 55 ? 'is-ok' : 'is-fix'}`}>{r.score}</span>
                  <div className="hcard__body">
                    <p className="hcard__title">{r.name} · <span className="muted">{r.grade}</span></p>
                    <p className="mono small">{new Date(r.createdAt).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })} · {r.source}{r.markers.length ? ` · ${r.markers.length} marker${r.markers.length > 1 ? 's' : ''}` : ''}</p>
                    {r.notes && <p className="hcard__notes">{r.notes}</p>}
                  </div>
                  <div className="hcard__actions">
                    <button className="btn btn--ghost btn--sm" onClick={() => load(r)}>Load</button>
                    <button className="btn btn--ghost btn--sm" onClick={() => remove(r.id)} aria-label={`Delete ${r.name} review`}>Delete</button>
                  </div>
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
        )}
      </section>
      <AnimatePresence>{toast && <motion.p className="toast" role="status" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }}>{toast}</motion.p>}</AnimatePresence>
      <Footer />
    </main>
  );
}
