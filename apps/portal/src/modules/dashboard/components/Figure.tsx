import type { ReactNode } from 'react';

interface FigureProps {
  label: string;
  value: string;
  hint?: ReactNode;
  tone?: 'default' | 'muted';
}

/** A large number over a small label. */
export function Figure({ label, value, hint, tone = 'default' }: FigureProps) {
  return (
    <div className={`portal-figure portal-figure--${tone}`}>
      <span className="portal-figure__value">{value}</span>
      <span className="portal-figure__label">{label}</span>
      {hint ? <span className="portal-figure__hint">{hint}</span> : null}
    </div>
  );
}
