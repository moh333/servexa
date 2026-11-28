import { ClipboardCheck, Settings, ShieldCheck, Wrench } from 'lucide-react';
import type { VisitType } from '../types';
import '../visits.css';

export interface VisitTypeBadgeProps {
  type: VisitType | string;
  label: string;
  className?: string;
}

export function VisitTypeBadge({
  type,
  label,
  className = '',
}: VisitTypeBadgeProps) {
  const variant =
    type === 'preventive'
      ? 'preventive'
      : type === 'corrective'
        ? 'corrective'
        : 'warranty';

  const icon =
    type === 'preventive' ? (
      <ClipboardCheck size={16} strokeWidth={1.75} aria-hidden="true" />
    ) : type === 'corrective' ? (
      <Wrench size={16} strokeWidth={1.75} aria-hidden="true" />
    ) : type === 'installation' ? (
      <Settings size={16} strokeWidth={1.75} aria-hidden="true" />
    ) : (
      <ShieldCheck size={16} strokeWidth={1.75} aria-hidden="true" />
    );

  return (
    <span
      className={`visit-type-badge visit-type-badge--${variant} ${className}`.trim()}
    >
      {icon}
      <span>{label}</span>
    </span>
  );
}
