import { ShieldAlert } from 'lucide-react';
import { useLocale } from '../../context/LocaleContext';
import './ui.css';

export interface WarrantyBadgeProps {
  warrantyEndsAt: string | null | undefined;
  warrantyDaysRemaining?: number | null;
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
  warrantyDaysRemaining: number | null | undefined,
): WarrantyEvaluation | null {
  if (warrantyDaysRemaining === null || warrantyDaysRemaining === undefined) {
    return null;
  }

  return {
    daysRemaining: warrantyDaysRemaining,
    isExpiringWithin30Days:
      warrantyDaysRemaining >= 0 && warrantyDaysRemaining <= 30,
    isExpired: warrantyDaysRemaining < 0,
  };
}

export function WarrantyBadge({
  warrantyEndsAt,
  warrantyDaysRemaining,
  showAlways = false,
  className = '',
}: WarrantyBadgeProps) {
  const { t } = useLocale();
  const evalResult = evaluateWarranty(warrantyDaysRemaining);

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
    text = `${t.devices.warranty.activePrefix} ${warrantyEndsAt ?? ''}`.trim();
  }

  return (
    <span className={`ui-warranty-badge ${className}`.trim()}>
      <ShieldAlert size={16} strokeWidth={1.75} aria-hidden="true" />
      <span>{text}</span>
    </span>
  );
}
