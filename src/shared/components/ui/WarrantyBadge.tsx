import { ShieldAlert } from 'lucide-react';
import { useLocale } from '../../context/LocaleContext';
import './ui.css';

export interface WarrantyBadgeProps {
  warrantyEndsAt: string | null | undefined;
  showAlways?: boolean;
  className?: string;
}

export interface WarrantyEvaluation {
  daysRemaining: number;
  isExpiringWithin30Days: boolean;
  isExpired: boolean;
}

// oxlint-disable-next-line react/only-export-components
export function evaluateWarranty(
  warrantyEndsAt: string | null | undefined,
): WarrantyEvaluation | null {
  if (!warrantyEndsAt) {
    return null;
  }

  const parts = warrantyEndsAt.split('-').map(Number);
  if (parts.length !== 3 || parts.some((n) => Number.isNaN(n))) {
    return null;
  }

  const [year, month, day] = parts;
  const now = new Date();
  const todayUtc = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  const targetUtc = Date.UTC(year, month - 1, day);
  const diffDays = Math.round((targetUtc - todayUtc) / 86_400_000);

  return {
    daysRemaining: diffDays,
    isExpiringWithin30Days: diffDays >= 0 && diffDays <= 30,
    isExpired: diffDays < 0,
  };
}

export function WarrantyBadge({
  warrantyEndsAt,
  showAlways = false,
  className = '',
}: WarrantyBadgeProps) {
  const { t } = useLocale();
  const evalResult = evaluateWarranty(warrantyEndsAt);

  if (!evalResult) {
    return null;
  }

  const { daysRemaining, isExpiringWithin30Days, isExpired } = evalResult;

  if (!showAlways && !isExpiringWithin30Days) {
    return null;
  }

  let text: string;
  if (isExpired) {
    text = t.devices.warranty.expired;
  } else if (daysRemaining === 0) {
    text = t.devices.warranty.expiresToday;
  } else if (daysRemaining === 1) {
    text = t.devices.warranty.expiresTomorrow;
  } else if (isExpiringWithin30Days) {
    text = `${t.devices.warranty.expiresInDaysPrefix} ${daysRemaining} ${t.devices.warranty.daysUnit}`;
  } else {
    text = `${t.devices.warranty.activePrefix} ${warrantyEndsAt}`;
  }

  return (
    <span className={`ui-warranty-badge ${className}`.trim()}>
      <ShieldAlert size={16} strokeWidth={1.75} aria-hidden="true" />
      <span>{text}</span>
    </span>
  );
}
