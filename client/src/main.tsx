import { StrictMode, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { Landing } from './pages/Landing';
import { CheckPage } from './pages/Check';
import { DrillPage, DrillsPage } from './pages/Drills';
import { PlanPage } from './pages/Plan';
import { ProgressPage } from './pages/Progress';
import { NotFound } from './pages/NotFound';
import { Nav } from './components/Nav';
import { useLenis } from './motion';
import './base.css';
import './styles.css';

const TITLES: Record<string, string> = {
  '/': 'MatMind: Wrestling Form Check App (Wrestler AI Clone)',
  '/check': 'Form check · MatMind', '/drills': 'Drills · MatMind', '/plan': 'Weekly plan · MatMind', '/progress': 'Progress · MatMind',
};
function ScrollManager() {
  useLenis();
  const { pathname, hash } = useLocation();
  useEffect(() => { if (!hash) window.scrollTo(0, 0); if (TITLES[pathname]) document.title = TITLES[pathname]; }, [pathname, hash]);
  return null;
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <ScrollManager />
      <a href="#main" className="skip">Skip to content</a>
      <Nav />
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/check" element={<CheckPage />} />
        <Route path="/drills" element={<DrillsPage />} />
        <Route path="/drills/:slug" element={<DrillPage />} />
        <Route path="/plan" element={<PlanPage />} />
        <Route path="/progress" element={<ProgressPage />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  </StrictMode>,
);
