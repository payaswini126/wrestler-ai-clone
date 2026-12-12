import { useEffect, useRef } from 'react';
import { prefersReducedMotion } from '../motion';
import { limbs, type KP, type Pts } from '../api';

/** Three coach poses the hero morphs through as you scroll: stance → level change → penetration step. */
const POSES: Pts[] = [
  { head: [0.52, 0.2], shoulder: [0.5, 0.31], hip: [0.42, 0.52], knee: [0.53, 0.69], ankle: [0.47, 0.9] },
  { head: [0.56, 0.32], shoulder: [0.52, 0.41], hip: [0.41, 0.6], knee: [0.56, 0.72], ankle: [0.47, 0.9] },
  { head: [0.62, 0.38], shoulder: [0.58, 0.48], hip: [0.48, 0.65], knee: [0.6, 0.88], ankle: [0.42, 0.9] },
];
const NAMES = ['STANCE', 'LEVEL CHANGE', 'PENETRATION STEP'];
const KEYS: KP[] = ['head', 'shoulder', 'hip', 'knee', 'ankle'];
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const ang = (a: number[], b: number[], c: number[]) => {
  const u = [a[0] - b[0], a[1] - b[1]], v = [c[0] - b[0], c[1] - b[1]];
  return (Math.acos(Math.max(-1, Math.min(1, (u[0] * v[0] + u[1] * v[1]) / (Math.hypot(...u) * Math.hypot(...v) || 1)))) * 180) / Math.PI;
};

/**
 * Interactive hero: a pose-tracked wrestler on a mat. The head and hands track the cursor, any joint can be dragged
 * (it springs back), scrolling morphs the pose, and chalk dust kicks up as it moves. HUD labels show live joint angles.
 */
export function MatHero() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const hud = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    const c = canvas.current!; const ctx = c.getContext('2d')!;
    const reduce = prefersReducedMotion();
    let w = 0, h = 0, dpr = 1, raf = 0, scrollT = 0, drag: KP | null = null;
    const mouse = { x: 0.7, y: 0.4, active: false };
    const off: Record<KP, [number, number]> = { head: [0, 0], shoulder: [0, 0], hip: [0, 0], knee: [0, 0], ankle: [0, 0] };
    const vel: Record<KP, [number, number]> = { head: [0, 0], shoulder: [0, 0], hip: [0, 0], knee: [0, 0], ankle: [0, 0] };
    const dust: { x: number; y: number; vx: number; vy: number; life: number }[] = [];
    let last: Pts | null = null;

    const resize = () => { const r = c.getBoundingClientRect(); dpr = Math.min(2, window.devicePixelRatio || 1); w = r.width; h = r.height; c.width = w * dpr; c.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); };
    const S = () => Math.min(w, h * 1.05);
    const toPx = ([x, y]: [number, number]): [number, number] => [w / 2 + (x - 0.5) * S(), h / 2 + (y - 0.55) * S()];
    const fromPx = (px: number, py: number): [number, number] => [(px - w / 2) / S() + 0.5, (py - h / 2) / S() + 0.55];

    const basePose = (): Pts => {
      const t = Math.min(1.999, scrollT * 2); const i = Math.floor(t); const k = t - i; const e = k * k * (3 - 2 * k);
      const a = POSES[i], b = POSES[i + 1];
      return Object.fromEntries(KEYS.map((n) => [n, [lerp(a[n][0], b[n][0], e), lerp(a[n][1], b[n][1], e)]])) as Pts;
    };
    const pose = (): Pts => {
      const p = basePose();
      // head + shoulder lean toward the cursor
      const lean = mouse.active ? Math.max(-0.04, Math.min(0.04, (mouse.x - p.head[0]) * 0.08)) : 0;
      return Object.fromEntries(KEYS.map((n) => [n, [p[n][0] + off[n][0] + (n === 'head' ? lean : n === 'shoulder' ? lean * 0.6 : 0), p[n][1] + off[n][1]]])) as Pts;
    };

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      const cx = w / 2, cy = h / 2 + S() * 0.05, R = S() * 0.48;
      // mat: outer circle, passivity band, centre circle and the start lines
      ctx.fillStyle = '#5B7CFA'; ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#FF8A3D'; ctx.beginPath(); ctx.arc(cx, cy, R * 0.86, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#211C3D'; ctx.beginPath(); ctx.arc(cx, cy, R * 0.8, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(214,245,91,.55)'; ctx.lineWidth = 2; ctx.setLineDash([6, 8]); ctx.beginPath(); ctx.arc(cx, cy, R * 0.18, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
      // grid ticks (HUD feel)
      ctx.fillStyle = 'rgba(255,255,255,.07)';
      for (let gx = 0; gx < w; gx += 32) for (let gy = 0; gy < h; gy += 32) ctx.fillRect(gx, gy, 1.5, 1.5);

      const p = pose(); const L = limbs(p); const px = (k: [number, number]) => toPx(k);
      const bone = (a: [number, number], b: [number, number], col: string, wd: number) => { const A = px(a), B = px(b); ctx.strokeStyle = col; ctx.lineWidth = wd; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(A[0], A[1]); ctx.lineTo(B[0], B[1]); ctx.stroke(); };
      const thick = S() * 0.055;
      // hands chase the cursor a little
      const hand: [number, number] = mouse.active ? [lerp(L.hand[0], mouse.x, 0.18), lerp(L.hand[1], mouse.y, 0.18)] : L.hand;
      // far side limbs (darker)
      bone(p.hip, L.rKnee, '#3B3470', thick); bone(L.rKnee, L.rAnkle, '#3B3470', thick);
      // body (singlet)
      bone(p.shoulder, p.hip, '#F7A8D8', thick * 1.5);
      bone(p.hip, p.knee, '#F7A8D8', thick * 1.15); bone(p.knee, p.ankle, '#F3F0FA', thick * 0.95);
      bone(p.shoulder, L.elbow, '#F3F0FA', thick * 0.8); bone(L.elbow, hand, '#F3F0FA', thick * 0.75);
      const H = px(p.head); ctx.fillStyle = '#F3F0FA'; ctx.beginPath(); ctx.arc(H[0], H[1], thick * 0.95, 0, Math.PI * 2); ctx.fill();
      // headgear strap
      ctx.strokeStyle = '#16132B'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(H[0], H[1], thick * 0.6, 0.3, 2.6); ctx.stroke();
      // skeleton overlay + joints
      ctx.strokeStyle = '#D6F55B'; ctx.lineWidth = 2; ctx.beginPath();
      [p.head, p.shoulder, p.hip, p.knee, p.ankle].forEach((k, i) => { const [x, y] = px(k); if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); }); ctx.stroke();
      for (const n of KEYS) {
        const [x, y] = px(p[n]); ctx.fillStyle = drag === n ? '#FF8A3D' : '#D6F55B';
        ctx.beginPath(); ctx.arc(x, y, drag === n ? 9 : 6, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#16132B'; ctx.lineWidth = 2; ctx.stroke();
      }
      const knee = Math.round(ang(p.hip, p.knee, p.ankle)), hip = Math.round(ang(p.shoulder, p.hip, p.knee));
      ctx.font = '600 12px "JetBrains Mono", ui-monospace, monospace'; ctx.fillStyle = '#D6F55B';
      const K = px(p.knee), Hp = px(p.hip);
      ctx.fillText(`KNEE ${knee}°`, K[0] + 14, K[1] + 4); ctx.fillText(`HIP ${hip}°`, Hp[0] - 76, Hp[1] - 6);
      // chalk dust
      for (let i = dust.length - 1; i >= 0; i--) {
        const d = dust[i]; d.x += d.vx; d.y += d.vy; d.vy += 0.02; d.life -= 0.015;
        if (d.life <= 0) { dust.splice(i, 1); continue; }
        ctx.fillStyle = `rgba(243,240,250,${d.life * 0.6})`; ctx.beginPath(); ctx.arc(d.x, d.y, 2 + (1 - d.life) * 3, 0, Math.PI * 2); ctx.fill();
      }
      if (hud.current) hud.current.textContent = `POSE ${NAMES[Math.min(2, Math.round(scrollT * 2))]} · KNEE ${knee}° · HIP ${hip}° · X ${p.head[0].toFixed(2)} Y ${p.head[1].toFixed(2)}`;
      // kick up dust when the feet move
      if (last && !reduce) {
        const moved = Math.hypot(p.ankle[0] - last.ankle[0], p.ankle[1] - last.ankle[1]) + Math.hypot(p.knee[0] - last.knee[0], p.knee[1] - last.knee[1]);
        if (moved > 0.002 && dust.length < 80) { const A = px(p.ankle); for (let i = 0; i < 3; i++) dust.push({ x: A[0], y: A[1], vx: (Math.random() - 0.5) * 2.4, vy: -Math.random() * 1.6, life: 1 }); }
      }
      last = p;
    };

    const step = () => {
      for (const n of KEYS) {
        if (n === drag) continue;
        // spring back to the base pose
        vel[n][0] = (vel[n][0] - off[n][0] * 0.08) * 0.84; vel[n][1] = (vel[n][1] - off[n][1] * 0.08) * 0.84;
        off[n][0] += vel[n][0]; off[n][1] += vel[n][1];
      }
      draw(); raf = requestAnimationFrame(step);
    };

    const local = (e: PointerEvent) => { const r = c.getBoundingClientRect(); return fromPx(e.clientX - r.left, e.clientY - r.top); };
    const down = (e: PointerEvent) => {
      const [x, y] = local(e); const p = pose();
      let best: KP | null = null, bd = 0.06;
      for (const n of KEYS) { const d = Math.hypot(p[n][0] - x, p[n][1] - y); if (d < bd) { bd = d; best = n; } }
      if (best) { drag = best; c.setPointerCapture(e.pointerId); c.style.cursor = 'grabbing'; }
    };
    const move = (e: PointerEvent) => {
      const [x, y] = local(e); mouse.x = x; mouse.y = y; mouse.active = true;
      if (drag) { const b = basePose(); off[drag] = [Math.max(-0.25, Math.min(0.25, x - b[drag][0])), Math.max(-0.25, Math.min(0.25, y - b[drag][1]))]; }
    };
    const up = () => { drag = null; c.style.cursor = ''; };
    const leave = () => { mouse.active = false; };
    const onScroll = () => { const r = c.getBoundingClientRect(); scrollT = Math.max(0, Math.min(1, -r.top / (r.height * 0.8))); if (reduce) draw(); };

    resize(); onScroll();
    window.addEventListener('resize', resize); window.addEventListener('scroll', onScroll, { passive: true });
    c.addEventListener('pointerdown', down); c.addEventListener('pointermove', move); window.addEventListener('pointerup', up); c.addEventListener('pointerleave', leave);
    if (reduce) draw(); else raf = requestAnimationFrame(step);
    return () => {
      cancelAnimationFrame(raf); window.removeEventListener('resize', resize); window.removeEventListener('scroll', onScroll);
      c.removeEventListener('pointerdown', down); c.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); c.removeEventListener('pointerleave', leave);
    };
  }, []);
  return (
    <div className="mathero">
      <canvas ref={canvas} className="mathero__canvas" role="img" aria-label="A wrestler on a mat drawn with a pose-tracking skeleton. Move the cursor, drag a joint or scroll to change the pose." />
      <p ref={hud} className="mathero__hud mono" aria-hidden="true">POSE STANCE · KNEE 131° · HIP 126°</p>
      <ol className="mathero__dirs mono" aria-hidden="true"><li>1. Move the cursor</li><li>2. Drag a joint</li><li>3. Scroll to shoot</li></ol>
    </div>
  );
}
