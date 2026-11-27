import { useLocale } from '../../../shared/context/LocaleContext';
import { formatNumber } from '../../../shared/lib/format';
import type { WarrantyDevice, WarrantyUrgencyTone } from '../types';
import { WarrantyRow } from './WarrantyRow';
import '../warranties.css';

export interface WarrantyGroupProps {
  title: string;
  tone: WarrantyUrgencyTone;
  devices: WarrantyDevice[];
  onSelectDevice: (device: WarrantyDevice) => void;
}

export function WarrantyGroup({
  title,
  tone,
  devices,
  onSelectDevice,
}: WarrantyGroupProps) {
  const { locale } = useLocale();

  if (devices.length === 0) {
    return null;
  }

  return (
    <section className="warranty-group" aria-label={title}>
      <header
        className={`warranty-group__header warranty-group__header--${tone}`}
      >
        <span>{title}</span>
        <span className="warranty-group__count">
          {formatNumber(devices.length, locale)}
        </span>
      </header>

      <div className="warranty-group__list">
        {devices.map((device) => (
          <WarrantyRow
            key={device.id}
            device={device}
            onSelect={onSelectDevice}
          />
        ))}
      </div>
    </section>
  );
}
