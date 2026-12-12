import { Link, NavLink, useLocation } from 'react-router-dom';
import { Logo } from './Logo';
import { useMagnetic, useScrolled } from '../motion';

export function Nav() {
  const small = useScrolled();
  const { pathname } = useLocation();
  const cta = useMagnetic<HTMLAnchorElement>(0.2);
  const home = pathname === '/';
  return (
    <header className={`nav ${small || !home ? 'nav--small' : ''}`}>
      <nav className="nav__inner" aria-label="Main">
        <Link to="/" className="nav__brand" aria-label="MatMind home"><Logo /> <span>MatMind</span></Link>
        <ul className="nav__links">
          <li><NavLink to="/check">Form check</NavLink></li>
          <li><NavLink to="/drills">Drills</NavLink></li>
          <li><NavLink to="/plan">Plan</NavLink></li>
          <li><NavLink to="/progress">Progress</NavLink></li>
        </ul>
        {home && <Link ref={cta} to="/check" className="btn btn--lime nav__cta">Check my form <span aria-hidden="true">→</span></Link>}
      </nav>
    </header>
  );
}
