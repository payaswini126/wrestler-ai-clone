import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';

/**
 * Shimmer button and border beam: restyled re-implementations of Magic UI's "Shimmer Button" and "Border Beam"
 * (MIT, published on 21st.dev by Dillion Verma), written in plain CSS for this project.
 */
export function ShimmerLink({ to, children, className = '' }: { to: string; children: ReactNode; className?: string }) {
  return (
    <Link to={to} className={`shimmer ${className}`}>
      <span className="shimmer__spark" aria-hidden="true" />
      <span className="shimmer__label">{children}</span>
    </Link>
  );
}
export function BorderBeam({ duration = 7 }: { duration?: number }) {
  return <span className="beam" aria-hidden="true" style={{ animationDuration: `${duration}s` }} />;
}

/** Rounded score gauge. */
export function Gauge({ score, size = 160, label }: { score: number; size?: number; label?: string }) {
  const r = 62, c = 2 * Math.PI * r * 0.75;
  const col = score >= 90 ? '#7BC74D' : score >= 75 ? '#D6F55B' : score >= 55 ? '#F9D65C' : '#FF8A3D';
  return (
    <div className="gauge" role="img" aria-label={`${label ?? 'Form score'} ${score} out of 100`} style={{ width: size, height: size }}>
      <svg viewBox="0 0 160 160" width={size} height={size} aria-hidden="true">
        <circle cx="80" cy="80" r={r} fill="none" stroke="#E4DEF7" strokeWidth="18" strokeDasharray={`${c} 999`} strokeLinecap="round" transform="rotate(135 80 80)" />
        <circle cx="80" cy="80" r={r} fill="none" stroke={col} strokeWidth="18" strokeDasharray={`${(c * score) / 100} 999`} strokeLinecap="round" transform="rotate(135 80 80)" className="gauge__arc" />
      </svg>
      <span className="gauge__num">{score}</span>
    </div>
  );
}
