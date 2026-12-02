import Icon from './Icon.jsx';
import { ORIGINS } from '../domain/indicators.js';

export function Card({ title, icon, action, children, className = '' }) {
  return (
    <section className={`card ${className}`}>
      {(title || action) && (
        <header className="card-head">
          <h2 className="card-title">
            {icon && <Icon name={icon} className="card-icon" />}
            {title}
          </h2>
          {action}
        </header>
      )}
      {children}
    </section>
  );
}

export function PageHeader({ title, subtitle, children }) {
  return (
    <div className="page-head">
      <div>
        <h1>{title}</h1>
        {subtitle && <p className="muted">{subtitle}</p>}
      </div>
      {children}
    </div>
  );
}

export function Badge({ tone = 'blue', children, title }) {
  return (
    <span className={`badge badge-${tone}`} title={title}>
      {children}
    </span>
  );
}

export const DemoBadge = () => (
  <Badge tone="amber" title="Donnée fictive, uniquement pour la démonstration">
    Fictif
  </Badge>
);

export const PendingBadge = () => (
  <Badge tone="grey" title="Fonctionnalité pas encore développée">
    À venir
  </Badge>
);

/** Origine d'une valeur : capteur / estimation du capteur / laboratoire. Toujours identifiable. */
export function OriginBadge({ origin }) {
  const meta = ORIGINS[origin];
  const tone = origin === 'lab' ? 'navy' : origin === 'sensor-estimate' ? 'blue-outline' : 'blue';
  return (
    <Badge tone={tone} title={meta.description}>
      {meta.label}
    </Badge>
  );
}

/** Bloc explicatif pour une fonctionnalité qui n'existe pas encore. */
export function PendingNotice({ title, children }) {
  return (
    <div className="pending-notice" role="note">
      <div className="pending-notice-head">
        <PendingBadge />
        <strong>{title}</strong>
      </div>
      {children && <div className="pending-notice-body">{children}</div>}
    </div>
  );
}

/**
 * Action pas encore développée. Volontairement NON cliquable et étiquetée « À venir »,
 * pour ne jamais faire passer un bouton inactif pour une fonction opérationnelle.
 */
export function PendingButton({ icon, children, hint }) {
  return (
    <div className="pending-button" aria-disabled="true" title={hint ?? 'Cette fonction sera développée dans une prochaine étape.'}>
      {icon && <Icon name={icon} />}
      <span className="pending-button-label">{children}</span>
      <PendingBadge />
    </div>
  );
}

export function EmptyState({ icon = 'info', title, children }) {
  return (
    <div className="empty-state">
      <Icon name={icon} size={28} />
      <strong>{title}</strong>
      {children && <div className="muted">{children}</div>}
    </div>
  );
}

/** Évolution : texte neutre, sans jugement ni alarme (jamais de rouge). */
export function Delta({ status, children }) {
  return <div className={`delta delta-${status}`}>{children}</div>;
}
