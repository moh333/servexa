import { ClipboardCheck, ShieldCheck, Wrench } from 'lucide-react';
import type { TaskType } from '../types';
import '../tasks.css';

export interface TaskTypeBadgeProps {
  type: TaskType | string;
  label: string;
  className?: string;
}

export function TaskTypeBadge({
  type,
  label,
  className = '',
}: TaskTypeBadgeProps) {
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
    ) : (
      <ShieldCheck size={16} strokeWidth={1.75} aria-hidden="true" />
    );

  return (
    <span
      className={`task-type-badge task-type-badge--${variant} ${className}`.trim()}
    >
      {icon}
      <span>{label}</span>
    </span>
  );
}
