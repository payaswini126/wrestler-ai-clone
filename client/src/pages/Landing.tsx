import { useState } from 'react';
import { Link } from 'react-router-dom';
import { MatHero } from '../components/MatHero';
import { PoseFigure } from '../components/PoseFigure';
import { BorderBeam, Gauge, ShimmerLink } from '../components/Fancy';
import { Footer } from '../components/Footer';
import { CountUp, Marquee, Reveal, TextEffect, Tilt, useMagnetic, withViewTransition } from '../motion';
import type { Pts } from '../api';

const SAMPLE: Pts = { head: [0.5, 0.14], shoulder: [0.49, 0.25], hip: [0.45, 0.5], knee: [0.5, 0.7], ankle: [0.47, 0.9] };
const IDEAL: Pts = { head: [0.52, 0.2], shoulder: [0.5, 0.31], hip: [0.42, 0.52], knee: [0.53, 0.69], ankle: [0.47, 0.9] };

const STYLES = {
  folkstyle: { label: 'Folkstyle', color: '#D6F55B', line: 'The American school and college style. Riding time, escapes and reversals matter, so bottom work gets its own days.', points: [['Takedown', '3'], ['Escape', '1'], ['Reversal', '2'], ['Near fall', '2–4']] },
  freestyle: { label: 'Freestyle', color: '#F7A8D8', line: 'The Olympic style with legs allowed. Short par terre, big exposure points, so plans lean on shots, gut wrenches and leg laces.', points: [['Takedown', '2'], ['Exposure', '2'], ['Big throw', '4–5'], ['Step out', '1']] },
  greco: { label: 'Greco-Roman', color: '#BDEFD5', line: 'Upper body only, no attacks below the waist. Plans swap leg attacks for pummeling, arm drags and body-lock throws.', points: [['Takedown', '2'], ['Gut wrench', '2'], ['Grand throw', '4–5'], ['Passivity', '1']] },
} as const;
type StyleKey = keyof typeof STYLES;

const FEATURES = [
  { t: 'Frame-by-frame form check', d: 'Load a clip, pause on the moment that matters and drop five joints on yourself. MatMind measures knee bend, hip hinge, back angle and hip height against a coach model.', c: 'tile--lime', e: '🎯' },
  { t: '18 techniques, three styles', d: 'Stance to body-lock throws, filtered by folkstyle, freestyle or Greco and by position: neutral, top, bottom or par terre.', c: 'tile--pink', e: '📚' },
  { t: 'A week plan that fits your season', d: 'Pick days, phase and focus. Get warm-ups, drills, live goes and strength work, with a round timer built in.', c: 'tile--blue', e: '🗓️' },
  { t: 'Progress you can see', d: 'Minutes, streaks, effort and every form score on one board, so you know the drilling is paying off.', c: 'tile--sun', e: '📈' },
];

export function Landing() {
  const cta = useMagnetic<HTMLAnchorElement>(0.25);
  const [style, setStyle] = useState<StyleKey>('folkstyle');
  const s = STYLES[style];
  return (
    <main id="main">
      <section className="hero">
        <div className="hero__copy">
          <p className="tag mono"><span aria-hidden="true">●</span> 2026 Edition · Startup Clone No.33 · Mat 01</p>
          <h1 className="hero__title"><TextEffect text="See what to fix" /> <em className="serif">between</em> <TextEffect text="practices." delay={0.3} /></h1>
          <p className="hero__lede">MatMind is a training partner for folkstyle, freestyle and Greco-Roman wrestlers. Check your stance, shot and sprawl frame by frame, drill the fix, follow a weekly plan and watch your form score climb.</p>
          <div className="hero__ctas">
            <Link ref={cta} to="/check" className="btn btn--lime btn--big">Run a free form check <span aria-hidden="true">→</span></Link>
            <Link to="/drills" className="btn btn--ghost-dark btn--big">Browse drills</Link>
          </div>
          <ul className="stickers" aria-label="Highlights">
            <li className="sticker sticker--pink">4 form checks</li>
            <li className="sticker sticker--mint">18 drills</li>
            <li className="sticker sticker--sun">round timer</li>
          </ul>
        </div>
        <MatHero />
        <a href="#how" className="scrollcue mono">Scroll to continue <span aria-hidden="true">↓</span></a>
      </section>

      <Marquee className="marquee--tangerine" items={['Stance & motion', 'Level change', 'Penetration step', 'Double leg', 'Sprawl', 'Stand-up', 'Half nelson', 'Gut wrench', 'Arm drag', 'Body lock']} />

      <section id="how" className="how wrap">
        <div className="how__sticky">
          <p className="eyebrow mono">How it works</p>
          <h2 className="h2">Film it. <em className="serif">Mark</em> it. Fix it.</h2>
          <p className="muted">No uploads leave your browser: the video plays locally and only the five joint positions go to the coach model.</p>
        </div>
        <ol className="how__steps">
          {[
            ['01', 'Film from the side', 'Prop your phone at hip height, side-on, and shoot a few reps of your stance, level change, shot or sprawl.', 'tile--pink'],
            ['02', 'Pause and mark five joints', 'Scrub to the key frame and drag head, shoulder, hip, knee and ankle onto your body. The angles update as you drag.', 'tile--lime'],
            ['03', 'Get the one thing to fix', 'MatMind scores each angle against the ideal range, names your weakest point and hands you the drills that fix it.', 'tile--blue'],
          ].map(([n, t, d, c], i) => (
            <li key={n}>
              <Reveal variant="wipe" delay={i * 80} className={`how__card ${c}`}>
                <span className="how__num mono">{n}</span>
                <h3>{t}</h3>
                <p>{d}</p>
              </Reveal>
            </li>
          ))}
        </ol>
      </section>

      <section className="demo wrap" aria-labelledby="demo-h">
        <Reveal className="demo__copy">
          <p className="eyebrow mono">Sample read-out</p>
          <h2 id="demo-h" className="h2">Standing tall? <em className="serif">It shows.</em></h2>
          <p className="muted">Here is a real result for the sample stance frame. The dashed ghost is the coach model; the athlete is standing too upright with straight legs, so the check scores it and points straight at the fix.</p>
          <ul className="readout mono">
            <li><span>Knee bend</span><b className="v-fix">157° · fix</b></li>
            <li><span>Hip hinge</span><b className="v-fix">157° · fix</b></li>
            <li><span>Back angle</span><b className="v-fix">9° · fix</b></li>
            <li><span>Head over knee</span><b className="v-good">0.00 · good</b></li>
            <li><span>Hip height</span><b className="v-fix">0.98 · fix</b></li>
          </ul>
          <ShimmerLink to="/check">Try it on the sample frame</ShimmerLink>
        </Reveal>
        <Reveal variant="pop" className="demo__card">
          <BorderBeam />
          <svg viewBox="0 0 1000 1000" className="demo__svg" role="img" aria-label="Illustrated wrestler standing too tall, with the coach model drawn as a dashed ghost">
            <PoseFigure p={SAMPLE} />
            <PoseFigure p={IDEAL} ghost />
          </svg>
          <div className="demo__gauge"><Gauge score={50} size={120} label="Sample stance score" /><span className="mono">Rebuild it</span></div>
        </Reveal>
      </section>

      <section className="bento wrap" aria-labelledby="feat-h">
        <h2 id="feat-h" className="h2 center">Everything between <em className="serif">the whistles</em></h2>
        <div className="bento__grid">
          {FEATURES.map((f, i) => (
            <Reveal key={f.t} delay={i * 70}>
              <Tilt className={`tile ${f.c}`}>
                <span className="tile__emoji" aria-hidden="true">{f.e}</span>
                <h3>{f.t}</h3>
                <p>{f.d}</p>
              </Tilt>
            </Reveal>
          ))}
          <Reveal delay={300}>
            <div className="tile tile--ink stat">
              <p className="stat__big"><CountUp to={5} /> <span>joints</span></p>
              <p className="stat__big"><CountUp to={17} /> <span>angle rules</span></p>
              <p className="stat__big"><CountUp to={7} /> <span>S&amp;C blocks</span></p>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="styles wrap" aria-labelledby="styles-h">
        <h2 id="styles-h" className="h2">One app, <em className="serif">three</em> rulebooks</h2>
        <div className="pilltoggle" role="tablist" aria-label="Wrestling style">
          {(Object.keys(STYLES) as StyleKey[]).map((k) => (
            <button key={k} role="tab" aria-selected={style === k} className={style === k ? 'is-on' : ''} onClick={() => withViewTransition(() => setStyle(k))}>{STYLES[k].label}</button>
          ))}
        </div>
        <div className="styles__panel" role="tabpanel" style={{ background: s.color }}>
          <p className="styles__line">{s.line}</p>
          <ul className="styles__pts">{s.points.map(([a, b]) => <li key={a}><b>{b}</b><span>{a}</span></li>)}</ul>
        </div>
      </section>

      <section className="final wrap">
        <Reveal variant="pop" className="final__card">
          <h2 className="h2">Your next practice starts <em className="serif">now</em>.</h2>
          <p>A demo athlete with a week of history is ready for you. No sign-up, nothing to install.</p>
          <div className="hero__ctas center">
            <ShimmerLink to="/plan">Open my week plan</ShimmerLink>
            <Link to="/progress" className="btn btn--ghost btn--big">See progress board</Link>
          </div>
        </Reveal>
      </section>
      <Footer />
    </main>
  );
}
