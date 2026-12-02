import { useState } from 'react';
import { Building2, Search, SlidersHorizontal, X } from 'lucide-react';
import {
  BottomSheet,
  Button,
  COVERAGE_TYPES,
  Input,
  Select,
  type CoverageType,
} from '@servexa/shared';
import { useLocale } from '@servexa/shared';
import { formatNumber } from '@servexa/shared';
import type { CustomerOption } from '../../devices/types';
import type { ContractStatus } from '../types';
import '../../devices/devices.css';

const STATUS_VALUES: readonly ContractStatus[] = [
  'active',
  'expired',
  'cancelled',
];

export interface ContractFiltersProps {
  search: string;
  customerId: string;
  status: ContractStatus | '';
  coverageType: CoverageType | '';
  expiringWithin: string;
  customers: CustomerOption[];
  onSearchChange: (value: string) => void;
  onCustomerChange: (value: string) => void;
  onStatusChange: (value: ContractStatus | '') => void;
  onCoverageTypeChange: (value: CoverageType | '') => void;
  onExpiringWithinChange: (value: string) => void;
  onClearAll: () => void;
}

export function ContractFilters({
  search,
  customerId,
  status,
  coverageType,
  expiringWithin,
  customers,
  onSearchChange,
  onCustomerChange,
  onStatusChange,
  onCoverageTypeChange,
  onExpiringWithinChange,
  onClearAll,
}: ContractFiltersProps) {
  const { locale, t } = useLocale();
  const [sheetOpen, setSheetOpen] = useState<boolean>(false);

  const [draftCustomerId, setDraftCustomerId] = useState<string>(customerId);
  const [draftStatus, setDraftStatus] = useState<ContractStatus | ''>(status);
  const [draftCoverageType, setDraftCoverageType] = useState<
    CoverageType | ''
  >(coverageType);
  const [draftExpiring, setDraftExpiring] = useState<string>(expiringWithin);

  const handleOpenSheet = () => {
    setDraftCustomerId(customerId);
    setDraftStatus(status);
    setDraftCoverageType(coverageType);
    setDraftExpiring(expiringWithin);
    setSheetOpen(true);
  };

  const handleApplySheet = () => {
    onCustomerChange(draftCustomerId);
    onStatusChange(draftStatus);
    onCoverageTypeChange(draftCoverageType);
    onExpiringWithinChange(draftExpiring);
    setSheetOpen(false);
  };

  const handleResetSheet = () => {
    setDraftCustomerId('');
    setDraftStatus('');
    setDraftCoverageType('');
    setDraftExpiring('');
    onCustomerChange('');
    onStatusChange('');
    onCoverageTypeChange('');
    onExpiringWithinChange('');
    setSheetOpen(false);
  };

  const activeCustomer = customers.find(
    (c) => String(c.id) === customerId,
  );

  const activeSheetCount =
    (customerId ? 1 : 0) +
    (status ? 1 : 0) +
    (coverageType ? 1 : 0) +
    (expiringWithin ? 1 : 0);

  const hasAnyActive = activeSheetCount > 0 || Boolean(search.trim());

  return (
    <section className="device-filters" aria-label={t.contracts.title}>
      <Input
        type="search"
        placeholder={t.contracts.searchPlaceholder}
        aria-label={t.contracts.searchPlaceholder}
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
            <span>{t.contracts.statuses[status]}</span>
            <X size={14} strokeWidth={1.75} aria-hidden="true" />
          </button>
        ) : null}

        {coverageType ? (
          <button
            type="button"
            className="ui-filter-tag"
            onClick={() => onCoverageTypeChange('')}
          >
            <span>{t.contracts.coverageTypes[coverageType]}</span>
            <X size={14} strokeWidth={1.75} aria-hidden="true" />
          </button>
        ) : null}

        {expiringWithin ? (
          <button
            type="button"
            className="ui-filter-tag"
            onClick={() => onExpiringWithinChange('')}
          >
            <span>{t.contracts.expiringWithin30}</span>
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
            {t.contracts.filterStatus}
          </span>
          <div
            className="ui-sheet-pills"
            role="group"
            aria-label={t.contracts.filterStatus}
          >
            <button
              type="button"
              className={`device-filter-chip ${draftStatus === '' ? 'device-filter-chip--active' : ''}`.trim()}
              onClick={() => setDraftStatus('')}
              aria-pressed={draftStatus === ''}
            >
              <span>{t.contracts.allStatuses}</span>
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
                  <span>{t.contracts.statuses[st]}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="ui-sheet-section">
          <span className="ui-sheet-section__label">
            {t.contracts.filterCoverageType}
          </span>
          <div
            className="ui-sheet-pills"
            role="group"
            aria-label={t.contracts.filterCoverageType}
          >
            <button
              type="button"
              className={`device-filter-chip ${draftCoverageType === '' ? 'device-filter-chip--active' : ''}`.trim()}
              onClick={() => setDraftCoverageType('')}
              aria-pressed={draftCoverageType === ''}
            >
              <span>{t.contracts.allCoverageTypes}</span>
            </button>
            {COVERAGE_TYPES.map((type) => {
              const isActive = draftCoverageType === type;
              return (
                <button
                  key={type}
                  type="button"
                  className={`device-filter-chip ${isActive ? 'device-filter-chip--active' : ''}`.trim()}
                  onClick={() => setDraftCoverageType(isActive ? '' : type)}
                  aria-pressed={isActive}
                >
                  <span>{t.contracts.coverageTypes[type]}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="ui-sheet-section">
          <span className="ui-sheet-section__label">
            {t.contracts.filterExpiring}
          </span>
          <div
            className="ui-sheet-pills"
            role="group"
            aria-label={t.contracts.filterExpiring}
          >
            <button
              type="button"
              className={`device-filter-chip ${draftExpiring === '' ? 'device-filter-chip--active' : ''}`.trim()}
              onClick={() => setDraftExpiring('')}
              aria-pressed={draftExpiring === ''}
            >
              <span>{t.contracts.expiringAll}</span>
            </button>
            <button
              type="button"
              className={`device-filter-chip ${draftExpiring === '30' ? 'device-filter-chip--active' : ''}`.trim()}
              onClick={() =>
                setDraftExpiring(draftExpiring === '30' ? '' : '30')
              }
              aria-pressed={draftExpiring === '30'}
            >
              <span>{t.contracts.expiringWithin30}</span>
            </button>
          </div>
        </div>

        {customers.length > 0 ? (
          <Select
            label={t.contracts.filterCustomer}
            value={draftCustomerId}
            onChange={(e) => setDraftCustomerId(e.target.value)}
            leadingIcon={<Building2 size={20} strokeWidth={1.75} />}
          >
            <option value="">{t.contracts.allCustomers}</option>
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
