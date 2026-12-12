import { limbs, type Pts } from '../api';

/** An illustrated athlete drawn from five side-view keypoints (used as the sample frame and as a ghost overlay). */
export function PoseFigure({ p, ghost = false, mat = true }: { p: Pts; ghost?: boolean; mat?: boolean }) {
  const L = limbs(p);
  const s = (k: [number, number]) => `${k[0] * 1000},${k[1] * 1000}`;
  const line = (a: [number, number], b: [number, number], color: string, w: number) => (
    <line x1={a[0] * 1000} y1={a[1] * 1000} x2={b[0] * 1000} y2={b[1] * 1000} stroke={color} strokeWidth={w} strokeLinecap="round" />
  );
  const t = L.thigh * 1000;
  if (ghost) {
    return (
      <g className="ghost" opacity="0.85">
        <polyline points={[p.head, p.shoulder, p.hip, p.knee, p.ankle].map(s).join(' ')} fill="none" stroke="#16132B" strokeWidth="5" strokeDasharray="10 10" strokeLinecap="round" />
        {[p.head, p.shoulder, p.hip, p.knee, p.ankle].map((k, i) => <circle key={i} cx={k[0] * 1000} cy={k[1] * 1000} r="9" fill="#F3F0FA" stroke="#16132B" strokeWidth="3" strokeDasharray="4 3" />)}
      </g>
    );
  }
  return (
    <g>
      {mat && <>
        <rect x="0" y="0" width="1000" height="1000" fill="#E4DEF7" />
        <ellipse cx="500" cy="930" rx="560" ry="120" fill="#5B7CFA" />
        <ellipse cx="500" cy="930" rx="470" ry="96" fill="#FF8A3D" />
        <ellipse cx="500" cy="930" rx="440" ry="88" fill="#2A2350" />
        <ellipse cx={p.ankle[0] * 1000} cy="912" rx="150" ry="16" fill="#16132B" opacity="0.35" />
      </>}
      {line(p.hip, L.rKnee, '#3B3470', t * 0.32)}{line(L.rKnee, L.rAnkle, '#3B3470', t * 0.28)}
      {line(p.shoulder, p.hip, '#E5579B', t * 0.52)}
      {line(p.hip, p.knee, '#E5579B', t * 0.38)}{line(p.knee, p.ankle, '#F2C9A8', t * 0.27)}
      {line(p.ankle, [p.ankle[0] + L.dir * 0.05, p.ankle[1] + 0.005], '#16132B', t * 0.18)}
      {line(p.shoulder, L.elbow, '#F2C9A8', t * 0.24)}{line(L.elbow, L.hand, '#F2C9A8', t * 0.22)}
      <circle cx={p.head[0] * 1000} cy={p.head[1] * 1000} r={t * 0.3} fill="#F2C9A8" />
      <path d={`M ${p.head[0] * 1000 - t * 0.3} ${p.head[1] * 1000} a ${t * 0.3} ${t * 0.3} 0 0 1 ${t * 0.6} 0`} fill="#16132B" />
      <circle cx={p.head[0] * 1000 - L.dir * t * 0.05} cy={p.head[1] * 1000 + t * 0.05} r={t * 0.11} fill="#5B7CFA" stroke="#16132B" strokeWidth="4" />
    </g>
  );
}
