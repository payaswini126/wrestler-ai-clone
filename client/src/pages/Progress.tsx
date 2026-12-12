import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, type Progress } from '../api';
import { Footer } from '../components/Footer';
import { CountUp, Reveal } from '../motion';

const KIND = { plan: ['Plan sessions', '#FF8A3D'], drill: ['Drills', '#5B7CFA'], workout: ['Strength & conditioning', '#F7A8D8'] } as Record<string, [string, string]>;

export function ProgressPage() {
  const [p, setP] = useState<Progress | null>(null); const [err, setErr] = useState('');
  const load = () => api<Progress>('/api/progress').then(setP).catch((e) => setErr(e.message));
  useEffect(() => { load(); }, []);
  const del = async (id: number) => { await api(`/api/sessions/${id}`, { method: 'DELETE' }); load(); };
  if (err) return <main id="main" className="page wrap"><p className="error" role="alert">{err}</p></main>;
  if (!p) return <main id="main" className="page wrap"><h1 className="h1">Progress</h1><p className="muted">Loading…</p></main>;
  const max = Math.max(30, ...p.last14.map((d) => d.minutes));
  const totalKind = p.byKind.reduce((s, k) => s + k.minutes, 0) || 1;
  let acc = 0;
  const trend = p.scoreTrend.slice(-10);
  const tx = (i: number) => (trend.length < 2 ? 150 : 20 + (i * 260) / (trend.length - 1));
  const ty = (s: number) => 130 - (s / 100) * 110;
  return (
    <main id="main" className="page">
      <header className="page__head wrap">
        <p className="eyebrow mono">Progress board · last 14 days</p>
        <h1 className="h1">Progress</h1>
        <p className="muted">Every drill, plan session and form check you log lands here.</p>
      </header>
      <section className="wrap kpis kpis--4" aria-label="Key numbers">
        <Reveal className="kpi tile--lime"><b><CountUp to={p.stats.streak} /></b><span>day streak</span></Reveal>
        <Reveal className="kpi tile--pink" delay={60}><b><CountUp to={p.stats.last14Minutes} /></b><span>minutes in 14 days</span></Reveal>
        <Reveal className="kpi tile--sun" delay={120}><b>{p.stats.avgRpe ?? '–'}</b><span>average effort (RPE)</span></Reveal>
        <Reveal className="kpi tile--mint" delay={180}><b>{p.stats.bestScore ?? '–'}</b><span>best form score</span></Reveal>
      </section>
      <section className="wrap charts">
        <Reveal className="chart chart--wide">
          <h2 className="h3">Mat minutes per day</h2>
          <div className="bars" role="img" aria-label={`Minutes per day for the last 14 days, total ${p.stats.last14Minutes} minutes`}>
            {p.last14.map((d, i) => (
              <div key={d.day} className="bars__col">
                <span className="bars__bar" style={{ height: `${Math.max(4, (d.minutes / max) * 100)}%`, background: d.minutes ? ['#FF8A3D', '#5B7CFA', '#F7A8D8', '#D6F55B'][i % 4] : '#E4DEF7', transitionDelay: `${i * 30}ms` }} />
                <span className="bars__lbl mono">{new Date(d.day + 'T00:00:00').toLocaleDateString(undefined, { weekday: 'narrow' })}</span>
              </div>
            ))}
          </div>
        </Reveal>
        <Reveal className="chart" delay={80}>
          <h2 className="h3">Form score trend</h2>
          {trend.length ? (
            <svg viewBox="0 0 300 150" className="trend" role="img" aria-label={`Form scores over time: ${trend.map((t) => t.score).join(', ')}`}>
              {[25, 50, 75, 100].map((g) => <line key={g} x1="10" x2="290" y1={ty(g)} y2={ty(g)} stroke="#E4DEF7" strokeDasharray="4 6" />)}
              <polyline points={trend.map((t, i) => `${tx(i)},${ty(t.score)}`).join(' ')} fill="none" stroke="#16132B" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" className="trend__line" />
              {trend.map((t, i) => <g key={t.id}><circle cx={tx(i)} cy={ty(t.score)} r="9" fill={t.score >= 75 ? '#D6F55B' : t.score >= 55 ? '#F9D65C' : '#FF8A3D'} stroke="#16132B" strokeWidth="3" /><text x={tx(i)} y={ty(t.score) - 16} textAnchor="middle" className="trend__lbl">{t.score}</text></g>)}
            </svg>
          ) : <p className="muted">No form checks yet. <Link to="/check">Run one</Link>.</p>}
        </Reveal>
        <Reveal className="chart" delay={140}>
          <h2 className="h3">Where the time went</h2>
          <div className="donutwrap">
            <svg viewBox="0 0 120 120" className="donut" role="img" aria-label={p.byKind.map((k) => `${KIND[k.kind][0]} ${k.minutes} minutes`).join(', ')}>
              {p.byKind.map((k) => { const len = (k.minutes / totalKind) * 289; const el = <circle key={k.kind} cx="60" cy="60" r="46" fill="none" stroke={KIND[k.kind][1]} strokeWidth="20" strokeDasharray={`${len} 289`} strokeDashoffset={-acc} transform="rotate(-90 60 60)" />; acc += len; return el; })}
              <text x="60" y="66" textAnchor="middle" className="donut__num">{p.stats.minutes}</text>
            </svg>
            <ul className="legend">{p.byKind.map((k) => <li key={k.kind}><span style={{ background: KIND[k.kind][1] }} aria-hidden="true" />{KIND[k.kind][0]} <b className="mono">{k.minutes}m</b></li>)}</ul>
          </div>
        </Reveal>
      </section>
      <section className="wrap" aria-labelledby="rec-h">
        <h2 id="rec-h" className="h2">Recent sessions</h2>
        <ul className="sessions">
          {p.recent.map((s) => (
            <li key={s.id} className="srow">
              <span className="srow__dot" style={{ background: KIND[s.kind]?.[1] }} aria-hidden="true" />
              <div className="srow__body"><p className="srow__title">{s.title}</p><p className="mono small">{new Date(s.done_on + 'T00:00:00').toLocaleDateString(undefined, { day: 'numeric', month: 'short' })} · {s.minutes} min{s.rpe ? ` · RPE ${s.rpe}` : ''}{s.notes ? ` · ${s.notes}` : ''}</p></div>
              <button className="btn btn--ghost btn--sm" onClick={() => del(s.id)} aria-label={`Delete session ${s.title}`}>Delete</button>
            </li>
          ))}
        </ul>
      </section>
      <Footer />
    </main>
  );
}
