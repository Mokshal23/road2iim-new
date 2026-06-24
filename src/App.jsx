import { BrowserRouter, Routes, Route, Link, NavLink } from 'react-router-dom';
import Home from './pages/Home';
import Mentor from './pages/Mentor';
import Articles from './pages/Articles';
import Mocks from './pages/Mocks';
import ConceptVault from './pages/ConceptVault';

export default function App() {
  return (
    <BrowserRouter>
      <header className="app-header">
        <Link to="/" className="app-header__brand">
          <span className="app-header__logo">r2i</span>
          <span className="app-header__title">road2iim</span>
        </Link>
        <nav className="app-nav">
          <NavLink to="/" end className={({ isActive }) => `nav-link ${isActive ? 'nav-link--active' : ''}`}>
            Practice
          </NavLink>
          <NavLink to="/articles" className={({ isActive }) => `nav-link ${isActive ? 'nav-link--active' : ''}`}>
            Articles
          </NavLink>
          <NavLink to="/mocks" className={({ isActive }) => `nav-link ${isActive ? 'nav-link--active' : ''}`}>
            Mocks
          </NavLink>
          <NavLink to="/vault" className={({ isActive }) => `nav-link ${isActive ? 'nav-link--active' : ''}`}>
            Vault
          </NavLink>
          <NavLink to="/mentor" className={({ isActive }) => `nav-link nav-link--mentor ${isActive ? 'nav-link--active' : ''}`}>
            Mentor
          </NavLink>
        </nav>
      </header>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/mentor" element={<Mentor />} />
        <Route path="/articles" element={<Articles />} />
        <Route path="/mocks" element={<Mocks />} />
        <Route path="/vault" element={<ConceptVault />} />
      </Routes>
    </BrowserRouter>
  );
}
