import { useState } from 'react';
import { Building2, Search, SlidersHorizontal, X } from 'lucide-react';
import {
  BottomSheet,
  Button,
  Input,
  Select,
} from '../../../shared/components/ui';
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
  facilities: FacilityOption[];
  onSearchChange: (value: string) => void;
  onFacilityChange: (value: string) => void;
  onCategoryChange: (value: DeviceCategory | '') => void;
  onStatusChange: (value: DeviceStatus | '') => void;
  onClearAll: () => void;
}

function formatArabicCount(count: number): string {
  try {
    return new Intl.NumberFormat('ar-EG').format(count);
  } catch {
    return String(count);
  }
}

export function DeviceFilters({
  search,
  facilityId,
  category,
  status,
  facilities,
  onSearchChange,
  onFacilityChange,
  onCategoryChange,
  onStatusChange,
  onClearAll,
}: DeviceFiltersProps) {
  const { t } = useLocale();
  const [sheetOpen, setSheetOpen] = useState<boolean>(false);

  // Local draft state inside the sheet, applied when tapping "تطبيق"
  const [draftFacilityId, setDraftFacilityId] = useState<string>(facilityId);
  const [draftCategory, setDraftCategory] = useState<DeviceCategory | ''>(
    category,
  );
  const [draftStatus, setDraftStatus] = useState<DeviceStatus | ''>(status);

  const handleOpenSheet = () => {
    setDraftFacilityId(facilityId);
    setDraftCategory(category);
    setDraftStatus(status);
    setSheetOpen(true);
  };

  const handleApplySheet = () => {
    onFacilityChange(draftFacilityId);
    onCategoryChange(draftCategory);
    onStatusChange(draftStatus);
    setSheetOpen(false);
  };

  const handleResetSheet = () => {
    setDraftFacilityId('');
    setDraftCategory('');
    setDraftStatus('');
    onFacilityChange('');
    onCategoryChange('');
    onStatusChange('');
    setSheetOpen(false);
  };

  const activeFacility = facilities.find(
    (f) => String(f.id) === facilityId,
  );

  const activeSheetCount =
    (facilityId ? 1 : 0) + (category ? 1 : 0) + (status ? 1 : 0);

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
              {formatArabicCount(activeSheetCount)}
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

        {activeFacility ? (
          <button
            type="button"
            className="ui-filter-tag"
            onClick={() => onFacilityChange('')}
          >
            <span>{activeFacility.name}</span>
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

        {facilities.length > 0 ? (
          <Select
            label={t.devices.filterFacility}
            value={draftFacilityId}
            onChange={(e) => setDraftFacilityId(e.target.value)}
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
      </BottomSheet>
    </section>
  );
}
