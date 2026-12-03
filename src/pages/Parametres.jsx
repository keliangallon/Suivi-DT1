import { useState } from 'react';
import { NavLink, Navigate, useParams } from 'react-router-dom';
import { listUserEntries } from './entryTypes.js';
import { useApp } from '../state/AppContext.jsx';
import { Badge, Card, OriginBadge, PageHeader, PendingBadge, PendingButton, PendingNotice } from '../ui/components.jsx';
import Icon from '../ui/Icon.jsx';
import { INDICATORS, DEFAULT_HIDDEN, DEFAULT_ORDER, getIndicator } from '../domain/indicators.js';
import { GLUCOSE_UNITS, HBA1C_UNITS } from '../domain/units.js';
import { SCENARIOS } from '../data/demoScenarios.js';
import { defaultPrefs } from '../state/prefs.js';

const APP_VERSION = '0.2.0 — saisie manuelle';

const SECTIONS = [
  { id: 'compte', label: 'Mon compte', icon: 'user' },
  { id: 'apparence', label: 'Apparence', icon: 'eye' },
  { id: 'indicateurs', label: 'Mes indicateurs', icon: 'sliders' },
  { id: 'notifications', label: 'Notifications', icon: 'bell' },
  { id: 'donnees', label: 'Données et confidentialité', icon: 'shield' },
  { id: 'aide', label: 'Aide et informations', icon: 'help' },
  { id: 'demo', label: 'Mode démonstration', icon: 'flag' },
];

export default function Parametres() {
  const { section } = useParams();
  if (section && !SECTIONS.some((s) => s.id === section)) return <Navigate to="/parametres" replace />;
  const current = section ?? 'compte';

  return (
    <>
      <PageHeader title="Paramètres" subtitle="Compte, affichage, indicateurs, notifications et confidentialité." />
      <div className="settings-layout">
        <nav className="settings-menu card" aria-label="Rubriques des paramètres">
          {SECTIONS.map((s) => (
            <NavLink key={s.id} to={`/parametres/${s.id}`} className={s.id === current ? 'active' : ''}>
              <Icon name={s.icon} />
              {s.label}
            </NavLink>
          ))}
        </nav>
        <div className="stack">
          {current === 'compte' && <Compte />}
          {current === 'apparence' && <Apparence />}
          {current === 'indicateurs' && <MesIndicateurs />}
          {current === 'notifications' && <Notifications />}
          {current === 'donnees' && <Donnees />}
          {current === 'aide' && <Aide />}
          {current === 'demo' && <Demo />}
        </div>
      </div>
    </>
  );
}

function Compte() {
  const { user, syncStatus } = useApp();
  return (
    <Card title="Mon compte" icon="user">
      <div className="stack">
        <div>
          <div className="field-label">Compte actuel</div>
          <p>
            {user.displayName} {user.isDemo && <Badge tone="amber">Fictif</Badge>}
          </p>
        </div>
        <div>
          <div className="field-label">Synchronisation entre appareils</div>
          <p className="muted">{syncStatus.reason}</p>
        </div>
        <PendingNotice title="Compte personnel, coordonnées et mot de passe">
          <p>
            La création d’un compte et la synchronisation automatique entre appareils exigent une base centralisée, hébergée sur
            un hébergeur adapté aux données de santé. Elles seront développées après validation de l’architecture de sécurité.
          </p>
        </PendingNotice>
      </div>
    </Card>
  );
}

function Apparence() {
  const { prefs, updatePrefs } = useApp();
  return (
    <Card title="Apparence et accessibilité" icon="eye">
      <div className="field">
        <span className="field-label">Taille du texte</span>
        <div className="tabs" role="radiogroup" aria-label="Taille du texte">
          {[
            ['normal', 'Normale'],
            ['large', 'Grande'],
          ].map(([id, text]) => (
            <button
              key={id}
              type="button"
              role="radio"
              aria-checked={prefs.textSize === id}
              className={`tab ${prefs.textSize === id ? 'is-on' : ''}`}
              onClick={() => updatePrefs({ textSize: id })}
            >
              {text}
            </button>
          ))}
        </div>
      </div>
      <div style={{ marginTop: '1rem' }}>
        <PendingNotice title="Autres préférences d’affichage">
          <p>Thème, contraste renforcé et réduction des animations seront ajoutés ultérieurement.</p>
        </PendingNotice>
      </div>
    </Card>
  );
}

function MesIndicateurs() {
  const { prefs, updatePrefs, label } = useApp();
  const { order, hidden, labels } = prefs.indicators;

  const patchIndicators = (patch) => updatePrefs((p) => ({ indicators: { ...p.indicators, ...patch } }));
  const move = (index, dir) => {
    const next = [...order];
    const j = index + dir;
    if (j < 0 || j >= next.length) return;
    [next[index], next[j]] = [next[j], next[index]];
    patchIndicators({ order: next });
  };
  const toggle = (key) =>
    patchIndicators({ hidden: hidden.includes(key) ? hidden.filter((k) => k !== key) : [...hidden, key] });
  const rename = (key, value) => patchIndicators({ labels: { ...labels, [key]: value } });

  return (
    <>
      <Card title="Indicateurs" icon="sliders">
        <div className="callout callout-soft" style={{ marginBottom: '0.8rem' }}>
          <Icon name="info" />
          <p>
            Vous pouvez renommer les abréviations, changer leur ordre et choisir ceux qui s’affichent sur le tableau de bord.
            Renommer un indicateur ne change <strong>jamais</strong> son calcul ni sa définition médicale.
          </p>
        </div>
        <div>
          {order.map((key, index) => {
            const def = getIndicator(key);
            const isHidden = hidden.includes(key);
            return (
              <div key={key} className="indicator-row">
                <div className="arrow-btns">
                  <button type="button" className="icon-btn" onClick={() => move(index, -1)} disabled={index === 0} aria-label={`Monter ${def.name}`}>
                    <Icon name="arrowUp" size={16} />
                  </button>
                  <button type="button" className="icon-btn" onClick={() => move(index, 1)} disabled={index === order.length - 1} aria-label={`Descendre ${def.name}`}>
                    <Icon name="arrowDown" size={16} />
                  </button>
                </div>
                <div className="stack" style={{ gap: '0.15rem' }}>
                  <div className="row">
                    <strong>{def.name}</strong>
                    <OriginBadge origin={def.origin} />
                  </div>
                  <span className="muted small">{def.description}</span>
                </div>
                <div className="indicator-controls">
                  <div className="field">
                    <label htmlFor={`lab-${key}`} className="small">
                      Nom affiché
                    </label>
                    <input
                      id={`lab-${key}`}
                      type="text"
                      maxLength={12}
                      value={labels[key] ?? ''}
                      placeholder={def.defaultAbbr}
                      onChange={(e) => rename(key, e.target.value)}
                      style={{ width: '8rem' }}
                    />
                  </div>
                  <label className="checkbox">
                    <input type="checkbox" checked={!isHidden} onChange={() => toggle(key)} />
                    <span className="small">Sur l’accueil</span>
                  </label>
                </div>
              </div>
            );
          })}
        </div>
        <div className="row" style={{ marginTop: '1rem' }}>
          <button type="button" className="btn btn-secondary" onClick={() => patchIndicators({ labels: {} })}>
            Revenir aux noms par défaut
          </button>
          <button
            type="button"
            className="btn btn-ghost"
            onClick={() => patchIndicators({ order: [...DEFAULT_ORDER], hidden: [...DEFAULT_HIDDEN] })}
          >
            Rétablir l’ordre et l’affichage par défaut
          </button>
        </div>
      </Card>

      <Card title="Unités d’affichage" icon="sliders">
        <div className="row" style={{ alignItems: 'flex-end' }}>
          <div className="field">
            <label htmlFor="u-glu">Glycémie</label>
            <select id="u-glu" value={prefs.units.glucose} onChange={(e) => updatePrefs((p) => ({ units: { ...p.units, glucose: e.target.value } }))}>
              {GLUCOSE_UNITS.map((u) => (
                <option key={u}>{u}</option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="u-hba">HbA1c et GMI</label>
            <select id="u-hba" value={prefs.units.hba1c} onChange={(e) => updatePrefs((p) => ({ units: { ...p.units, hba1c: e.target.value } }))}>
              {HBA1C_UNITS.map((u) => (
                <option key={u}>{u}</option>
              ))}
            </select>
          </div>
        </div>
        <p className="muted small" style={{ marginTop: '0.7rem' }}>
          Les données restent stockées en mg/dL et en % ; les conversions ne servent qu’à l’affichage. TIR, TBR, TAR et CV restent
          en %.
        </p>
      </Card>
    </>
  );
}

function Notifications() {
  const cats = [
    ['Rappel de saisie des bilans capteur', 'bell'],
    ['Rappel d’enregistrement des résultats biologiques', 'flask'],
    ['Échéances du traitement', 'calendar'],
    ['Objectifs', 'target'],
  ];
  return (
    <Card title="Notifications" icon="bell">
      <PendingNotice title="Notifications push — à développer">
        <p>
          Uniquement des notifications push, avec des catégories indépendantes que vous activerez ou désactiverez, et une
          fréquence que vous choisirez vous-même. Leur disponibilité dépendra des permissions du navigateur et du système.
        </p>
      </PendingNotice>
      <div style={{ marginTop: '0.8rem' }}>
        {cats.map(([text, icon]) => (
          <div key={text} className="switch-row" aria-disabled="true">
            <span className="row">
              <Icon name={icon} className="card-icon" /> {text}
            </span>
            <span className="row">
              <PendingBadge />
              <span className="fake-switch" aria-hidden="true" />
            </span>
          </div>
        ))}
      </div>
    </Card>
  );
}

function Donnees() {
  return (
    <Card title="Données et confidentialité" icon="shield">
      <div className="stack">
        <div className="callout callout-warn">
          <Icon name="info" />
          <p>
            Cette version est une démonstration : <strong>ne saisissez aucune donnée médicale réelle</strong>. Aucune donnée ne
            quitte votre appareil, et celles affichées sont fictives. Les données de santé réelles ne seront traitées qu’après
            validation de l’hébergement (RGPD, HDS lorsque requis).
          </p>
        </div>
        <div className="row">
          <PendingButton icon="arrowDown">Exporter mes données</PendingButton>
          <PendingButton icon="close">Demander la suppression du compte</PendingButton>
        </div>
        <PendingNotice title="Informations de confidentialité">
          <p>La politique de confidentialité complète sera rédigée avec le choix de l’hébergement.</p>
        </PendingNotice>
      </div>
    </Card>
  );
}

function Aide() {
  return (
    <>
      <Card title="Définitions des indicateurs" icon="help">
        <p className="muted small" style={{ marginBottom: '0.6rem' }}>
          Les seuils indiqués sont ceux envisagés ; ils seront documentés et validés avant leur implémentation définitive.
        </p>
        <ul className="list">
          {INDICATORS.map((i) => (
            <li key={i.key}>
              <div className="row">
                <strong>
                  {i.defaultAbbr} — {i.name}
                </strong>
                <OriginBadge origin={i.origin} />
              </div>
              <p className="muted small">{i.description}</p>
            </li>
          ))}
        </ul>
      </Card>

      <Card title="GMI et HbA1c biologique : deux indicateurs différents" icon="info">
        <div className="stack">
          <p>
            Le <strong>GMI</strong> est une estimation calculée par le capteur : elle donne une indication régulière entre deux
            prises de sang. L’<strong>HbA1c biologique</strong> est mesurée en laboratoire : c’est la valeur de référence.
          </p>
          <p>Elles sont enregistrées séparément, avec leur source et leur date, et représentées différemment dans les graphiques. Un écart entre les deux n’est pas forcément une erreur.</p>
        </div>
      </Card>

      <Card title="À propos" icon="info">
        <div className="stack">
          <p>
            Suivi DT1 est un outil de consultation et de suivi personnel. Il ne prescrit aucune dose d’insuline, ne modifie aucun
            traitement et ne remplace jamais votre diabétologue ni les professionnels de santé.
          </p>
          <p className="muted small">Version {APP_VERSION}. Données fictives uniquement.</p>
        </div>
      </Card>
    </>
  );
}

function Demo() {
  const { prefs, updatePrefs, dataset, clearEntries } = useApp();
  const [confirmClear, setConfirmClear] = useState(false);
  const [clearError, setClearError] = useState(null);
  const entryCount = dataset ? listUserEntries(dataset).length : 0;

  const doClear = async () => {
    try {
      await clearEntries();
      setClearError(null);
    } catch (err) {
      setClearError(err.message);
    }
    setConfirmClear(false);
  };

  return (
    <Card title="Mode démonstration" icon="flag">
      <div className="stack">
        <div className="callout callout-soft">
          <Icon name="info" />
          <div className="stack" style={{ gap: '0.5rem' }}>
            <p>
              <strong>Mes saisies de démonstration : {entryCount}</strong> pour ce scénario. Elles sont conservées uniquement sur cet
              appareil, s’ajoutent aux données fictives et n’en modifient aucune.
            </p>
            {confirmClear ? (
              <div className="row">
                <span className="small">Effacer définitivement ces {entryCount} saisies ?</span>
                <button type="button" className="btn btn-primary btn-small" onClick={doClear}>
                  Oui, effacer
                </button>
                <button type="button" className="btn btn-ghost btn-small" onClick={() => setConfirmClear(false)}>
                  Annuler
                </button>
              </div>
            ) : (
              <div>
                <button type="button" className="btn btn-secondary btn-small" disabled={entryCount === 0} onClick={() => setConfirmClear(true)}>
                  Effacer mes saisies de ce scénario
                </button>
              </div>
            )}
            {clearError && <p className="small">{clearError}</p>}
          </div>
        </div>
        <p className="muted">Choisissez la situation à visualiser. Les données de tous les scénarios sont fictives.</p>
        <div className="stack" role="radiogroup" aria-label="Scénario de démonstration">
          {SCENARIOS.map((s) => (
            <label key={s.id} className="checkbox" style={{ alignItems: 'flex-start' }}>
              <input type="radio" name="scenario" checked={prefs.scenario === s.id} onChange={() => updatePrefs({ scenario: s.id })} style={{ marginTop: '0.3rem' }} />
              <span>
                <strong>{s.label}</strong>
                <br />
                <span className="muted small">{s.description}</span>
              </span>
            </label>
          ))}
        </div>
        <div className="row">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => updatePrefs({ onboarding: { status: 'new', done: [], step: 0 } })}
          >
            Réinitialiser le parcours de première connexion
          </button>
          <button type="button" className="btn btn-ghost" onClick={() => updatePrefs(defaultPrefs())}>
            Réinitialiser toutes les préférences
          </button>
        </div>
      </div>
    </Card>
  );
}
