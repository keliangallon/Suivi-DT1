import { Link, NavLink } from 'react-router-dom';
import Icon from './Icon.jsx';
import { NAV_ITEMS } from './nav.js';
import { SCENARIOS } from '../data/demoScenarios.js';
import { useApp } from '../state/AppContext.jsx';

function Logo() {
  return (
    <Link to="/" className="logo" aria-label="Suivi DT1 — accueil">
      <span className="logo-mark">
        <Icon name="drop" size={18} />
      </span>
      <span className="logo-text">Suivi DT1</span>
    </Link>
  );
}

function SettingsLink({ className = '' }) {
  return (
    <NavLink to="/parametres" className={({ isActive }) => `settings-link ${className} ${isActive ? 'active' : ''}`} aria-label="Paramètres">
      <Icon name="settings" />
      <span className="settings-link-label">Paramètres</span>
    </NavLink>
  );
}

function DemoBar() {
  const { prefs, updatePrefs } = useApp();
  const current = SCENARIOS.find((s) => s.id === prefs.scenario);
  return (
    <div className="demo-bar" role="region" aria-label="Mode démonstration">
      <span className="demo-bar-text">
        <strong>Démonstration.</strong> Données fictives : ne saisissez aucune donnée médicale réelle.
      </span>
      <label className="demo-bar-select">
        <span>Scénario</span>
        <select
          value={prefs.scenario}
          onChange={(e) => updatePrefs({ scenario: e.target.value })}
          title={current?.description}
        >
          {SCENARIOS.map((s) => (
            <option key={s.id} value={s.id}>
              {s.label}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}

export default function Layout({ children }) {
  return (
    <div className="app-shell">
      <aside className="sidebar" aria-label="Navigation principale">
        <Logo />
        <nav className="sidebar-nav">
          {NAV_ITEMS.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.end} className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
              <Icon name={item.icon} />
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>
        <SettingsLink className="sidebar-settings" />
      </aside>

      <div className="main-col">
        <header className="topbar">
          <Logo />
          <SettingsLink className="topbar-settings" />
        </header>
        <DemoBar />
        <main id="contenu" className="content">
          {children}
        </main>
      </div>

      <nav className="bottom-nav" aria-label="Navigation principale (mobile)">
        {NAV_ITEMS.map((item) => (
          <NavLink key={item.to} to={item.to} end={item.end} className={({ isActive }) => `bottom-item ${isActive ? 'active' : ''}`}>
            <Icon name={item.icon} />
            <span>{item.short ?? item.label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
