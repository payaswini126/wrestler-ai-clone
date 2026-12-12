import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api, LEVELS, STYLE_LABEL, type TechCard, type Technique } from '../api';
import { Footer } from '../components/Footer';
import { Reveal, Tilt, withViewTransition } from '../motion';

const POSITIONS = [['', 'Any position'], ['neutral', 'Neutral'], ['top', 'Top'], ['bottom', 'Bottom'], ['par-terre', 'Par terre']];
const CATS = [['', 'All types'], ['takedown', 'Takedowns'], ['defense', 'Defence'], ['escape', 'Escapes'], ['turn', 'Turns'], ['throw', 'Throws'], ['movement', 'Movement']];

export function DrillsPage() {
  const [style, setStyle] = useState(''); const [position, setPosition] = useState(''); const [cat, setCat] = useState(''); const [q, setQ] = useState('');
  const [list, setList] = useState<TechCard[] | null>(null); const [err, setErr] = useState('');
  useEffect(() => {
    const p = new URLSearchParams(); if (style) p.set('style', style); if (position) p.set('position', position); if (cat) p.set('category', cat); if (q.trim()) p.set('q', q.trim());
    const t = setTimeout(() => api<{ techniques: TechCard[] }>(`/api/techniques?${p}`).then((r) => withViewTransition(() => setList(r.techniques))).catch((e) => setErr(e.message)), 120);
    return () => clearTimeout(t);
  }, [style, position, cat, q]);
  return (
    <main id="main" className="page">
      <header className="page__head wrap">
        <p className="eyebrow mono">Technique library · {list?.length ?? '…'} shown</p>
        <h1 className="h1">Drills</h1>
        <p className="muted">Every technique has steps, three coaching cues, the mistakes to watch for and a drill timer you can log straight to your progress.</p>
      </header>
      <section className="wrap filters" aria-label="Filters">
        <div className="pilltoggle" role="group" aria-label="Style">
          {[['', 'All styles'], ['folkstyle', 'Folkstyle'], ['freestyle', 'Freestyle'], ['greco', 'Greco']].map(([v, l]) => <button key={v} aria-pressed={style === v} className={style === v ? 'is-on' : ''} onClick={() => setStyle(v)}>{l}</button>)}
        </div>
        <div className="filters__row">
          <label className="field"><span className="sr-only">Position</span><select value={position} onChange={(e) => setPosition(e.target.value)}>{POSITIONS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></label>
          <label className="field"><span className="sr-only">Type</span><select value={cat} onChange={(e) => setCat(e.target.value)}>{CATS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></label>
          <label className="field field--grow"><span className="sr-only">Search drills</span><input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search: sprawl, underhook, head up…" maxLength={60} /></label>
        </div>
      </section>
      {err && <p className="wrap error" role="alert">{err}</p>}
      <section className="wrap drillgrid" aria-label="Techniques">
        {list?.length === 0 && <p className="muted">Nothing matches. Try another style or clear the search.</p>}
        {list?.map((t, i) => (
          <Reveal key={t.slug} delay={(i % 6) * 50}>
            <Tilt className="dcard" style={{ background: t.color }}>
              <Link to={`/drills/${t.slug}`} className="dcard__link">
                <span className="dcard__emoji" aria-hidden="true">{t.emoji}</span>
                <h2 className="dcard__title">{t.name}</h2>
                <p className="dcard__sum">{t.summary}</p>
                <p className="dcard__meta mono">{t.position.replace('-', ' ')} · {LEVELS[t.level]} · {t.minutes} min</p>
                <ul className="dcard__styles">{t.styles.map((s) => <li key={s}>{STYLE_LABEL[s]}</li>)}</ul>
                {t.check && <span className="dcard__badge mono">form check</span>}
              </Link>
            </Tilt>
          </Reveal>
        ))}
      </section>
      <Footer />
    </main>
  );
}

export function DrillPage() {
  const { slug = '' } = useParams();
  const [t, setT] = useState<Technique | null>(null); const [err, setErr] = useState('');
  const [left, setLeft] = useState(0); const [running, setRunning] = useState(false); const [reps, setReps] = useState(0); const [logged, setLogged] = useState('');
  useEffect(() => { setT(null); setErr(''); setLogged(''); setReps(0); api<Technique>(`/api/techniques/${slug}`).then((x) => { setT(x); setLeft(x.minutes * 60); document.title = `${x.name} drill · MatMind`; }).catch((e) => setErr(e.message)); }, [slug]);
  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setLeft((s) => { if (s <= 1) { setRunning(false); return 0; } return s - 1; }), 1000);
    return () => clearInterval(id);
  }, [running]);
  const log = async () => {
    if (!t) return;
    const used = Math.max(1, Math.round((t.minutes * 60 - left) / 60)) || t.minutes;
    await api('/api/sessions', { json: { kind: 'drill', ref: t.slug, title: t.name, minutes: left === t.minutes * 60 ? t.minutes : used, notes: reps ? `${reps} reps` : undefined } });
    setLogged(`Logged ${left === t.minutes * 60 ? t.minutes : used} min${reps ? ` and ${reps} reps` : ''} to your progress.`);
  };
  if (err) return <main id="main" className="page wrap"><h1 className="h1">Drill not found</h1><p><Link to="/drills">Back to drills</Link></p></main>;
  if (!t) return <main id="main" className="page wrap"><p className="muted">Loading…</p></main>;
  const pct = 1 - left / (t.minutes * 60);
  return (
    <main id="main" className="page">
      <section className="wrap drill">
        <div className="drill__hero" style={{ background: t.color }}>
          <Link to="/drills" className="mono back">← All drills</Link>
          <span className="drill__emoji" aria-hidden="true">{t.emoji}</span>
          <h1 className="h1">{t.name}</h1>
          <p className="drill__sum">{t.summary}</p>
          <p className="mono">{t.styles.map((s) => STYLE_LABEL[s]).join(' · ')} · {t.position.replace('-', ' ')} · {LEVELS[t.level]}</p>
        </div>
        <div className="drill__grid">
          <div>
            <h2 className="h3">Steps</h2>
            <ol className="steps">{t.steps.map((s, i) => <li key={i}><span className="steps__n mono">{i + 1}</span>{s}</li>)}</ol>
            <h2 className="h3">Coach cues</h2>
            <ul className="cues">{t.cues.map((c, i) => <li key={c} className={`sticker sticker--${['pink', 'mint', 'sun'][i % 3]}`}>{c}</li>)}</ul>
            <h2 className="h3">Watch for</h2>
            <ul className="mistakes">{t.mistakes.map((m) => <li key={m}>{m}</li>)}</ul>
            {t.check && <p><Link className="btn btn--lime" to="/check">Form-check your {t.checkName?.toLowerCase()} →</Link></p>}
          </div>
          <aside className="timer" aria-label="Drill timer">
            <p className="mono">Drill timer</p>
            <div className="timer__ring" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(pct * 100)} aria-label="Drill time used">
              <svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="52" fill="none" stroke="#E4DEF7" strokeWidth="12" /><circle cx="60" cy="60" r="52" fill="none" stroke="#FF8A3D" strokeWidth="12" strokeLinecap="round" strokeDasharray={`${pct * 326.7} 999`} transform="rotate(-90 60 60)" /></svg>
              <span className="timer__num mono">{Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}</span>
            </div>
            <div className="timer__btns">
              <button className="btn btn--ink" onClick={() => setRunning((r) => !r)}>{running ? 'Pause' : left === 0 ? 'Done' : 'Start'}</button>
              <button className="btn btn--ghost" onClick={() => { setRunning(false); setLeft(t.minutes * 60); }}>Reset</button>
            </div>
            <div className="reps"><button className="btn btn--sun btn--sm" onClick={() => setReps((r) => Math.max(0, r - 1))} aria-label="One rep less">−</button><span className="mono" aria-live="polite">{reps} reps</span><button className="btn btn--sun btn--sm" onClick={() => setReps((r) => r + 1)} aria-label="One more rep">+</button></div>
            <button className="btn btn--lime btn--block" onClick={log}>Log this drill</button>
            {logged && <p className="ok" role="status">{logged} <Link to="/progress">See progress</Link></p>}
          </aside>
        </div>
        {t.related.length > 0 && <>
          <h2 className="h3">Pairs well with</h2>
          <ul className="drillchips">{t.related.map((r) => <li key={r.slug}><Link to={`/drills/${r.slug}`} style={{ background: r.color }}><span aria-hidden="true">{r.emoji}</span> {r.name}</Link></li>)}</ul>
        </>}
      </section>
      <Footer />
    </main>
  );
}
