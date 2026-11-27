import './ui.css';

export type DeviceStatusValue =
  | 'active'
  | 'under_maintenance'
  | 'retired'
  | 'pending'
  | 'in_progress'
  | 'done'
  | 'skipped'
  | string;

export interface StatusBadgeProps {
  status: DeviceStatusValue;
  label: string;
  className?: string;
}

export function StatusBadge({
  status,
  label,
  className = '',
}: StatusBadgeProps) {
  const variant =
    status === 'active' || status === 'done'
      ? 'active'
      : status === 'under_maintenance' || status === 'in_progress'
        ? 'maintenance'
        : 'retired';

  return (
    <span
      className={`ui-status-badge ui-status-badge--${variant} ${className}`.trim()}
    >
      <span className="ui-status-badge__dot" aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
}
