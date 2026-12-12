import { useEffect } from 'react';
import { Link } from 'react-router-dom';
export function NotFound() {
  useEffect(() => {
    document.title = 'Page not found · MatMind';
    const m = document.createElement('meta'); m.name = 'robots'; m.content = 'noindex'; document.head.appendChild(m);
    return () => { m.remove(); };
  }, []);
  return (
    <main id="main" className="page wrap notfound">
      <p className="mono eyebrow">404 · out of bounds</p>
      <h1 className="h1">Step back in the circle.</h1>
      <p className="muted">That page stepped off the mat.</p>
      <p><Link className="btn btn--ink" to="/">Back to MatMind</Link></p>
    </main>
  );
}
