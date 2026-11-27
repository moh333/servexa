import {
  Building2,
  Search,
  ShieldAlert,
  X,
} from 'lucide-react';
import { Input, Select } from '../../../shared/components/ui';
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
        leadingIcon={<Search size={20} strokeWidth={1.75} />}
      />

      {facilities.length > 0 ? (
        <Select
          aria-label={t.devices.filterFacility}
          value={facilityId}
          onChange={(e) => onFacilityChange(e.target.value)}
          leadingIcon={<Building2 size={20} strokeWidth={1.75} />}
        >
          <option value="">{t.devices.allFacilities}</option>
          {facilities.map((fac) => (
            <option key={fac.id} value={String(fac.id)}>
              {fac.name}
            </option>
          ))}
        </Select>
      ) : null}

      <div
        className="device-filter-chips-row"
        role="group"
        aria-label={t.devices.filterStatus}
      >
        <button
          type="button"
          className={`device-filter-chip ${status === '' ? 'device-filter-chip--active' : ''}`.trim()}
          onClick={() => onStatusChange('')}
          aria-pressed={status === ''}
        >
          <span>{t.devices.allStatuses}</span>
        </button>
        {STATUS_VALUES.map((st) => {
          const isActive = status === st;
          return (
            <button
              key={st}
              type="button"
              className={`device-filter-chip ${isActive ? 'device-filter-chip--active' : ''}`.trim()}
              onClick={() => onStatusChange(isActive ? '' : st)}
              aria-pressed={isActive}
            >
              <span>{t.devices.statuses[st]}</span>
            </button>
          );
        })}
      </div>

      <div
        className="device-filter-chips-row"
        role="group"
        aria-label={t.devices.filterCategory}
      >
        <button
          type="button"
          className={`device-filter-chip ${category === '' ? 'device-filter-chip--active' : ''}`.trim()}
          onClick={() => onCategoryChange('')}
          aria-pressed={category === ''}
        >
          <span>{t.devices.allCategories}</span>
        </button>
        {CATEGORY_VALUES.map((cat) => {
          const isActive = category === cat;
          return (
            <button
              key={cat}
              type="button"
              className={`device-filter-chip ${isActive ? 'device-filter-chip--active' : ''}`.trim()}
              onClick={() => onCategoryChange(isActive ? '' : cat)}
              aria-pressed={isActive}
            >
              <span>{t.devices.categories[cat]}</span>
            </button>
          );
        })}
      </div>

      {hasActiveFilter ? (
        <div className="device-filters__footer">
          {warrantyExpiringOnly ? (
            <button
              type="button"
              className="device-filter-chip device-filter-chip--active"
              onClick={onClearWarrantyFilter}
            >
              <ShieldAlert size={16} strokeWidth={1.75} aria-hidden="true" />
              <span>{t.devices.warrantyExpiringChip}</span>
              <X size={16} strokeWidth={1.75} aria-hidden="true" />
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
