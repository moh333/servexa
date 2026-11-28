import { useState } from 'react';
import { Building2, Search, SlidersHorizontal, X } from 'lucide-react';
import {
  BottomSheet,
  Button,
  Input,
  Select,
} from '../../../shared/components/ui';
import { useLocale } from '../../../shared/context/LocaleContext';
import { formatNumber } from '../../../shared/lib/format';
import type {
  CustomerOption,
  DeviceCategory,
  DeviceStatus,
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
  customerId: string;
  category: DeviceCategory | '';
  status: DeviceStatus | '';
  customers: CustomerOption[];
  onSearchChange: (value: string) => void;
  onCustomerChange: (value: string) => void;
  onCategoryChange: (value: DeviceCategory | '') => void;
  onStatusChange: (value: DeviceStatus | '') => void;
  onClearAll: () => void;
}

export function DeviceFilters({
  search,
  customerId,
  category,
  status,
  customers,
  onSearchChange,
  onCustomerChange,
  onCategoryChange,
  onStatusChange,
  onClearAll,
}: DeviceFiltersProps) {
  const { locale, t } = useLocale();
  const [sheetOpen, setSheetOpen] = useState<boolean>(false);

  const [draftCustomerId, setDraftCustomerId] = useState<string>(customerId);
  const [draftCategory, setDraftCategory] = useState<DeviceCategory | ''>(
    category,
  );
  const [draftStatus, setDraftStatus] = useState<DeviceStatus | ''>(status);

  const handleOpenSheet = () => {
    setDraftCustomerId(customerId);
    setDraftCategory(category);
    setDraftStatus(status);
    setSheetOpen(true);
  };

  const handleApplySheet = () => {
    onCustomerChange(draftCustomerId);
    onCategoryChange(draftCategory);
    onStatusChange(draftStatus);
    setSheetOpen(false);
  };

  const handleResetSheet = () => {
    setDraftCustomerId('');
    setDraftCategory('');
    setDraftStatus('');
    onCustomerChange('');
    onCategoryChange('');
    onStatusChange('');
    setSheetOpen(false);
  };

  const activeCustomer = customers.find(
    (c) => String(c.id) === customerId,
  );

  const activeSheetCount =
    (customerId ? 1 : 0) + (category ? 1 : 0) + (status ? 1 : 0);

  const hasAnyActive = activeSheetCount > 0 || Boolean(search.trim());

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

      <div className="ui-filter-bar">
        <button
          type="button"
          className={`ui-filter-trigger ${activeSheetCount > 0 ? 'ui-filter-trigger--active' : ''}`.trim()}
          onClick={handleOpenSheet}
        >
          <SlidersHorizontal size={16} strokeWidth={1.75} aria-hidden="true" />
          <span>{t.controls.filterButton}</span>
          {activeSheetCount > 0 ? (
            <span className="ui-filter-trigger__badge">
              {formatNumber(activeSheetCount, locale)}
            </span>
          ) : null}
        </button>

        {status ? (
          <button
            type="button"
            className="ui-filter-tag"
            onClick={() => onStatusChange('')}
          >
            <span>{t.devices.statuses[status]}</span>
            <X size={14} strokeWidth={1.75} aria-hidden="true" />
          </button>
        ) : null}

        {category ? (
          <button
            type="button"
            className="ui-filter-tag"
            onClick={() => onCategoryChange('')}
          >
            <span>{t.devices.categories[category]}</span>
            <X size={14} strokeWidth={1.75} aria-hidden="true" />
          </button>
        ) : null}

        {activeCustomer ? (
          <button
            type="button"
            className="ui-filter-tag"
            onClick={() => onCustomerChange('')}
          >
            <span>{activeCustomer.name}</span>
            <X size={14} strokeWidth={1.75} aria-hidden="true" />
          </button>
        ) : null}

        {hasAnyActive ? (
          <button
            type="button"
            className="ui-filter-clear-btn"
            onClick={onClearAll}
          >
            {t.controls.clearShort}
          </button>
        ) : null}
      </div>

      <BottomSheet
        open={sheetOpen}
        title={t.controls.filterButton}
        closeLabel={t.controls.closeSheet}
        onClose={() => setSheetOpen(false)}
        footer={
          <>
            <Button
              type="button"
              variant="ghost"
              onClick={handleResetSheet}
            >
              {t.controls.resetFilters}
            </Button>
            <Button
              type="button"
              variant="primary"
              onClick={handleApplySheet}
            >
              {t.controls.applyFilters}
            </Button>
          </>
        }
      >
        <div className="ui-sheet-section">
          <span className="ui-sheet-section__label">
            {t.devices.filterStatus}
          </span>
          <div
            className="ui-sheet-pills"
            role="group"
            aria-label={t.devices.filterStatus}
          >
            <button
              type="button"
              className={`device-filter-chip ${draftStatus === '' ? 'device-filter-chip--active' : ''}`.trim()}
              onClick={() => setDraftStatus('')}
              aria-pressed={draftStatus === ''}
            >
              <span>{t.devices.allStatuses}</span>
            </button>
            {STATUS_VALUES.map((st) => {
              const isActive = draftStatus === st;
              return (
                <button
                  key={st}
                  type="button"
                  className={`device-filter-chip ${isActive ? 'device-filter-chip--active' : ''}`.trim()}
                  onClick={() => setDraftStatus(isActive ? '' : st)}
                  aria-pressed={isActive}
                >
                  <span>{t.devices.statuses[st]}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="ui-sheet-section">
          <span className="ui-sheet-section__label">
            {t.devices.filterCategory}
          </span>
          <div
            className="ui-sheet-pills"
            role="group"
            aria-label={t.devices.filterCategory}
          >
            <button
              type="button"
              className={`device-filter-chip ${draftCategory === '' ? 'device-filter-chip--active' : ''}`.trim()}
              onClick={() => setDraftCategory('')}
              aria-pressed={draftCategory === ''}
            >
              <span>{t.devices.allCategories}</span>
            </button>
            {CATEGORY_VALUES.map((cat) => {
              const isActive = draftCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  className={`device-filter-chip ${isActive ? 'device-filter-chip--active' : ''}`.trim()}
                  onClick={() => setDraftCategory(isActive ? '' : cat)}
                  aria-pressed={isActive}
                >
                  <span>{t.devices.categories[cat]}</span>
                </button>
              );
            })}
          </div>
        </div>

        {customers.length > 0 ? (
          <Select
            label={t.devices.filterCustomer}
            value={draftCustomerId}
            onChange={(e) => setDraftCustomerId(e.target.value)}
            leadingIcon={<Building2 size={20} strokeWidth={1.75} />}
          >
            <option value="">{t.devices.allCustomers}</option>
            {customers.map((cust) => (
              <option key={cust.id} value={String(cust.id)}>
                {cust.name}
              </option>
            ))}
          </Select>
        ) : null}
      </BottomSheet>
    </section>
  );
}
