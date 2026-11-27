import type { ReactNode } from 'react';
import './ui.css';

export type StatCardAccent = 'green' | 'orange' | 'amber' | 'teal';

export interface StatCardProps {
  icon: ReactNode;
  label: string;
  value: number | string;
  accent: StatCardAccent;
  onClick?: () => void;
}

export function StatCard({
  icon,
  label,
  value,
  accent,
  onClick,
}: StatCardProps) {
  const content = (
    <>
      <div className="ui-stat-card__top">
        <span className="ui-stat-card__icon" aria-hidden="true">
          {icon}
        </span>
      </div>
      <div className="ui-stat-card__body">
        <div className="ui-stat-card__value">{value}</div>
        <div className="ui-stat-card__label">{label}</div>
      </div>
    </>
  );

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        className={`ui-stat-card ui-stat-card--${accent} ui-stat-card--interactive`}
      >
        {content}
      </button>
    );
  }

  return (
    <article className={`ui-stat-card ui-stat-card--${accent}`}>
      {content}
    </article>
  );
}
