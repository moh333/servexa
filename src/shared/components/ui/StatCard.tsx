import type { ReactNode } from 'react';
import './ui.css';

export type StatCardAccent = 'green' | 'orange' | 'amber' | 'teal';

export interface StatCardProps {
  icon: ReactNode;
  label: string;
  value: number | string;
  accent: StatCardAccent;
}

export function StatCard({ icon, label, value, accent }: StatCardProps) {
  return (
    <article className={`ui-stat-card ui-stat-card--${accent}`}>
      <div className="ui-stat-card__top">
        <span className="ui-stat-card__icon" aria-hidden="true">
          {icon}
        </span>
      </div>
      <div className="ui-stat-card__body">
        <div className="ui-stat-card__value">{value}</div>
        <div className="ui-stat-card__label">{label}</div>
      </div>
    </article>
  );
}
