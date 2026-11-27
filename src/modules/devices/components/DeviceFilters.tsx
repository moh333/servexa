import { useId } from 'react';
import { Search, ShieldAlert, X } from 'lucide-react';
import { Input } from '../../../shared/components/ui';
import { useLocale } from '../../../shared/context/LocaleContext';
import type {
  DeviceCategory,
  DeviceStatus,
  FacilityOption,
} from '../types';
import '../devices.css';

const CATEGORY_VALUES: readonly DeviceCategory[] = [
  'ct_scan',
  'ultrasound',
  'xray',
  'mri',
  'other',
];

const STATUS_VALUES: readonly DeviceStatus[] = [
  'active',
  'under_maintenance',
  'retired',
];

export interface DeviceFiltersProps {
  search: string;
  facilityId: string;
  category: DeviceCategory | '';
  status: DeviceStatus | '';
  warrantyExpiringOnly: boolean;
  facilities: FacilityOption[];
  onSearchChange: (value: string) => void;
  onFacilityChange: (value: string) => void;
  onCategoryChange: (value: DeviceCategory | '') => void;
  onStatusChange: (value: DeviceStatus | '') => void;
  onClearWarrantyFilter: () => void;
  onClearAll: () => void;
}

export function DeviceFilters({
  search,
  facilityId,
  category,
  status,
  warrantyExpiringOnly,
  facilities,
  onSearchChange,
  onFacilityChange,
  onCategoryChange,
  onStatusChange,
  onClearWarrantyFilter,
  onClearAll,
}: DeviceFiltersProps) {
  const { t } = useLocale();
  const baseId = useId();
  const facilitySelectId = `${baseId}-facility`;
  const categorySelectId = `${baseId}-category`;
  const statusSelectId = `${baseId}-status`;

  const hasActiveFilter = Boolean(
    search.trim() ||
      facilityId ||
      category ||
      status ||
      warrantyExpiringOnly,
  );

  return (
    <section className="device-filters" aria-label={t.devices.title}>
      <Input
        type="search"
        placeholder={t.devices.searchPlaceholder}
        aria-label={t.devices.searchPlaceholder}
        value={search}
        onChange={(e) => onSearchChange(e.target.value)}
        leadingIcon={<Search size={18} />}
      />

      <div className="device-filters__grid">
        <div className="device-select-field">
          <label
            htmlFor={facilitySelectId}
            className="device-select-field__label"
          >
            {t.devices.filterFacility}
          </label>
          <select
            id={facilitySelectId}
            className="device-select"
            value={facilityId}
            onChange={(e) => onFacilityChange(e.target.value)}
          >
            <option value="">{t.devices.allFacilities}</option>
            {facilities.map((fac) => (
              <option key={fac.id} value={String(fac.id)}>
                {fac.name}
              </option>
            ))}
          </select>
        </div>

        <div className="device-select-field">
          <label
            htmlFor={categorySelectId}
            className="device-select-field__label"
          >
            {t.devices.filterCategory}
          </label>
          <select
            id={categorySelectId}
            className="device-select"
            value={category}
            onChange={(e) =>
              onCategoryChange(e.target.value as DeviceCategory | '')
            }
          >
            <option value="">{t.devices.allCategories}</option>
            {CATEGORY_VALUES.map((cat) => (
              <option key={cat} value={cat}>
                {t.devices.categories[cat]}
              </option>
            ))}
          </select>
        </div>

        <div className="device-select-field">
          <label htmlFor={statusSelectId} className="device-select-field__label">
            {t.devices.filterStatus}
          </label>
          <select
            id={statusSelectId}
            className="device-select"
            value={status}
            onChange={(e) =>
              onStatusChange(e.target.value as DeviceStatus | '')
            }
          >
            <option value="">{t.devices.allStatuses}</option>
            {STATUS_VALUES.map((st) => (
              <option key={st} value={st}>
                {t.devices.statuses[st]}
              </option>
            ))}
          </select>
        </div>
      </div>

      {hasActiveFilter ? (
        <div className="device-filters__chips">
          {warrantyExpiringOnly ? (
            <button
              type="button"
              className="device-filter-chip"
              onClick={onClearWarrantyFilter}
            >
              <ShieldAlert size={14} aria-hidden="true" />
              <span>{t.devices.warrantyExpiringChip}</span>
              <X size={14} aria-hidden="true" />
            </button>
          ) : (
            <span />
          )}

          <button
            type="button"
            className="device-filter-clear"
            onClick={onClearAll}
          >
            {t.devices.clearFilters}
          </button>
        </div>
      ) : null}
    </section>
  );
}
