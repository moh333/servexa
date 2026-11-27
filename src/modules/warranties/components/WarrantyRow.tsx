import { Building2, Calendar } from 'lucide-react';
import { useLocale } from '../../../shared/context/LocaleContext';
import type { WarrantyDevice, WarrantyUrgencyTone } from '../types';
import '../warranties.css';

export interface WarrantyRowProps {
  device: WarrantyDevice;
  onSelect: (device: WarrantyDevice) => void;
}

function formatArabicNumber(n: number): string {
  try {
    return new Intl.NumberFormat('ar-EG').format(n);
  } catch {
    return String(n);
  }
}

// oxlint-disable-next-line react/only-export-components
export function getWarrantyUrgencyTone(
  daysRemaining: number | null,
): WarrantyUrgencyTone {
  const days = daysRemaining ?? 0;
  if (days < 0) {
    return 'danger';
  }
  if (days <= 7) {
    return 'warning';
  }
  return 'neutral';
}

export function WarrantyRow({ device, onSelect }: WarrantyRowProps) {
  const { t } = useLocale();
  const days = device.warranty_days_remaining ?? 0;
  const tone = getWarrantyUrgencyTone(days);

  let figureText: string;
  if (days === 0) {
    figureText = t.warranties.figure.endsToday;
  } else if (days > 0) {
    if (days === 1) {
      figureText = t.warranties.figure.remainingOneDay;
    } else if (days === 2) {
      figureText = t.warranties.figure.remainingTwoDays;
    } else {
      const unit =
        days >= 3 && days <= 10
          ? t.warranties.figure.remainingDaysUnitPlural
          : t.warranties.figure.remainingDaysUnitSingular;
      figureText = `${t.warranties.figure.remainingDaysPrefix} ${formatArabicNumber(days)} ${unit}`;
    }
  } else {
    const elapsed = Math.abs(days);
    if (elapsed === 1) {
      figureText = t.warranties.figure.expiredOneDay;
    } else if (elapsed === 2) {
      figureText = t.warranties.figure.expiredTwoDays;
    } else {
      const unit =
        elapsed >= 3 && elapsed <= 10
          ? t.warranties.figure.expiredDaysUnitPlural
          : t.warranties.figure.expiredDaysUnitSingular;
      figureText = `${t.warranties.figure.expiredDaysPrefix} ${formatArabicNumber(elapsed)} ${unit}`;
    }
  }

  return (
    <button
      type="button"
      className="warranty-row"
      onClick={() => onSelect(device)}
    >
      <div className="warranty-row__details">
        <span className="warranty-row__name">{device.name}</span>
        <span className="warranty-row__serial">{device.serial_number}</span>

        <div className="warranty-row__meta">
          {device.facility ? (
            <span className="warranty-row__chip">
              <Building2 size={16} strokeWidth={1.75} aria-hidden="true" />
              <span>{device.facility.name}</span>
            </span>
          ) : null}

          {device.warranty_ends_at ? (
            <span className="warranty-row__chip">
              <Calendar size={16} strokeWidth={1.75} aria-hidden="true" />
              <span className="warranty-row__date">
                {device.warranty_ends_at}
              </span>
            </span>
          ) : null}
        </div>
      </div>

      <div
        className={`warranty-row__figure warranty-row__figure--${tone}`}
      >
        <span>{figureText}</span>
      </div>
    </button>
  );
}
