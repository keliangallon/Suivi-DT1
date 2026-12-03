import { useEffect, useRef } from 'react';
import { Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import Layout from './ui/Layout.jsx';
import { useApp } from './state/AppContext.jsx';
import Accueil from './pages/Accueil.jsx';
import Resultats from './pages/Resultats.jsx';
import Objectifs from './pages/Objectifs.jsx';
import Traitement from './pages/Traitement.jsx';
import Historique from './pages/Historique.jsx';
import Parametres from './pages/Parametres.jsx';
import Onboarding from './pages/Onboarding.jsx';
import Saisie from './pages/Saisie.jsx';

/** Propose le parcours de première connexion UNE seule fois, à la toute première ouverture. */
function FirstRunInvite() {
  const { prefs } = useApp();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const checked = useRef(false);

  useEffect(() => {
    if (checked.current) return;
    checked.current = true;
    if (prefs.onboarding.status === 'new' && pathname === '/') navigate('/bienvenue', { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return null;
}

export default function App() {
  return (
    <Layout>
      <FirstRunInvite />
      <Routes>
        <Route path="/" element={<Accueil />} />
        <Route path="/resultats" element={<Resultats />} />
        <Route path="/objectifs" element={<Objectifs />} />
        <Route path="/traitement" element={<Traitement />} />
        <Route path="/historique" element={<Historique />} />
        <Route path="/parametres" element={<Parametres />} />
        <Route path="/parametres/:section" element={<Parametres />} />
        <Route path="/saisie/:type" element={<Saisie />} />
        <Route path="/bienvenue" element={<Onboarding />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Layout>
  );
}
