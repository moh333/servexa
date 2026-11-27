import { Building2, Calendar } from 'lucide-react';
import { useLocale } from '../../../shared/context/LocaleContext';
import { formatDate, selectPlural } from '../../../shared/lib/format';
import type { WarrantyDevice, WarrantyUrgencyTone } from '../types';
import '../warranties.css';

export interface WarrantyRowProps {
  device: WarrantyDevice;
  onSelect: (device: WarrantyDevice) => void;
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
  const { locale, t } = useLocale();
  const days = device.warranty_days_remaining ?? 0;
  const tone = getWarrantyUrgencyTone(days);

  const figureText =
    days === 0
      ? t.warranties.figure.endsToday
      : days > 0
        ? selectPlural(t.warranties.figure.remaining, days, locale)
        : selectPlural(t.warranties.figure.expired, Math.abs(days), locale);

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
                {formatDate(device.warranty_ends_at, locale)}
              </span>
            </span>
          ) : null}
        </div>
      </div>

      <div className={`warranty-row__figure warranty-row__figure--${tone}`}>
        <span>{figureText}</span>
      </div>
    </button>
  );
}
