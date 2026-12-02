import { useLocale } from '../../context/LocaleContext';
import { formatNumber, interpolate } from '../../lib/format';
import './ui.css';

export interface DaysRemainingProps {
  days: number | null | undefined;
  emptyLabel?: string;
  className?: string;
}

export type DaysRemainingTone = 'danger' | 'warning' | 'neutral';

// oxlint-disable-next-line react/only-export-components
export function getDaysRemainingTone(days: number): DaysRemainingTone {
  if (days < 0) {
    return 'danger';
  }
  if (days < 30) {
    return 'warning';
  }
  return 'neutral';
}

export function DaysRemaining({
  days,
  emptyLabel,
  className = '',
}: DaysRemainingProps) {
  const { locale, t } = useLocale();

  if (days === null || days === undefined) {
    return (
      <span className={`ui-days-remaining ui-days-remaining--empty ${className}`.trim()}>
        {emptyLabel ?? t.portal.common.notSpecified}
      </span>
    );
  }

  const tone = getDaysRemainingTone(days);
  let label: string;

  if (days < 0) {
    label = interpolate(t.portal.daysRemaining.overdueBy, {
      days: formatNumber(Math.abs(days), locale),
    });
  } else if (days === 0) {
    label = t.portal.daysRemaining.today;
  } else {
    label = interpolate(t.portal.daysRemaining.remaining, {
      days: formatNumber(days, locale),
    });
  }

  return (
    <span
      className={`ui-days-remaining ui-days-remaining--${tone} ${className}`.trim()}
    >
      {label}
    </span>
  );
}
