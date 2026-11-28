import { Building2, Calendar, Cpu, FileText } from 'lucide-react';
import { StatusBadge, WarrantyBadge } from '../../../shared/components/ui';
import { useLocale } from '../../../shared/context/LocaleContext';
import { formatDate, formatNumber, interpolate } from '../../../shared/lib/format';
import type { Contract } from '../types';
import '../../devices/devices.css';

export interface ContractCardProps {
  contract: Contract;
  onSelect: (contract: Contract) => void;
}

export function ContractCard({ contract, onSelect }: ContractCardProps) {
  const { locale, t } = useLocale();
  const deviceCount = contract.device_ids?.length ?? 0;

  return (
    <button
      type="button"
      className="device-card"
      onClick={() => onSelect(contract)}
    >
      <div className="device-card__header">
        <div className="device-card__title-wrap">
          <span className="device-card__name">{contract.reference}</span>
          <span className="device-card__serial">{contract.coverage_basis}</span>
        </div>
        <StatusBadge status={contract.status} label={contract.status_label} />
      </div>

      <div className="device-card__meta">
        {contract.customer ? (
          <span className="device-card__category">
            <Building2 size={16} strokeWidth={1.75} aria-hidden="true" />
            <span>{contract.customer.name}</span>
          </span>
        ) : null}

        <span className="device-card__category">
          <Calendar size={16} strokeWidth={1.75} aria-hidden="true" />
          <span className="device-detail-row__value--ltr">
            {formatDate(contract.ends_at, locale)}
          </span>
        </span>

        {deviceCount > 0 ? (
          <span className="device-card__category">
            <Cpu size={16} strokeWidth={1.75} aria-hidden="true" />
            <span>
              {interpolate(t.contracts.fields.devicesCount, {
                n: formatNumber(deviceCount, locale),
              })}
            </span>
          </span>
        ) : null}

        {contract.coverage_notes ? (
          <span className="device-card__category">
            <FileText size={16} strokeWidth={1.75} aria-hidden="true" />
            <span>{contract.coverage_notes}</span>
          </span>
        ) : null}

        <WarrantyBadge
          warrantyEndsAt={contract.ends_at}
          warrantyDaysRemaining={contract.warranty_days_remaining}
        />
      </div>
    </button>
  );
}
