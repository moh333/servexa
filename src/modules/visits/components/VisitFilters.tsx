import { useState } from 'react';
import {
  Building2,
  Calendar,
  SlidersHorizontal,
  UserCheck,
  X,
} from 'lucide-react';
import {
  BottomSheet,
  Button,
  Input,
  Select,
} from '../../../shared/components/ui';
import { useLocale } from '../../../shared/context/LocaleContext';
import { formatNumber } from '../../../shared/lib/format';
import { useRole } from '../../../shared/lib/useRole';
import type { CustomerOption } from '../../devices/types';
import type {
  VisitEngineerSummary,
  VisitStatus,
  VisitType,
} from '../types';
import '../visits.css';

const STATUS_VALUES: readonly VisitStatus[] = [
  'scheduled',
  'in_progress',
  'completed',
  'skipped',
];

const TYPE_VALUES: readonly VisitType[] = [
  'preventive',
  'corrective',
  'installation',
  'warranty_followup',
];

export interface VisitFiltersProps {
  status: VisitStatus | '';
  type: VisitType | '';
  customerId: string;
  scheduledFrom: string;
  scheduledTo: string;
  engineerId: string;
  engineers: VisitEngineerSummary[];
  customers: CustomerOption[];
  onStatusChange: (value: VisitStatus | '') => void;
  onTypeChange: (value: VisitType | '') => void;
  onCustomerChange: (value: string) => void;
  onScheduledFromChange: (value: string) => void;
  onScheduledToChange: (value: string) => void;
  onEngineerChange: (value: string) => void;
  onClearAll: () => void;
}

export function VisitFilters({
  status,
  type,
  customerId,
  scheduledFrom,
  scheduledTo,
  engineerId,
  engineers,
  customers,
  onStatusChange,
  onTypeChange,
  onCustomerChange,
  onScheduledFromChange,
  onScheduledToChange,
  onEngineerChange,
  onClearAll,
}: VisitFiltersProps) {
  const { locale, t } = useLocale();
  const { isAdmin } = useRole();
  const [sheetOpen, setSheetOpen] = useState<boolean>(false);

  const [draftStatus, setDraftStatus] = useState<VisitStatus | ''>(status);
  const [draftType, setDraftType] = useState<VisitType | ''>(type);
  const [draftCustomerId, setDraftCustomerId] = useState<string>(customerId);
  const [draftFrom, setDraftFrom] = useState<string>(scheduledFrom);
  const [draftTo, setDraftTo] = useState<string>(scheduledTo);
  const [draftEngineerId, setDraftEngineerId] = useState<string>(engineerId);

  const handleOpenSheet = () => {
    setDraftStatus(status);
    setDraftType(type);
    setDraftCustomerId(customerId);
    setDraftFrom(scheduledFrom);
    setDraftTo(scheduledTo);
    setDraftEngineerId(engineerId);
    setSheetOpen(true);
  };

  const handleApplySheet = () => {
    onStatusChange(draftStatus);
    onTypeChange(draftType);
    onCustomerChange(draftCustomerId);
    onScheduledFromChange(draftFrom);
    onScheduledToChange(draftTo);
    if (isAdmin) {
      onEngineerChange(draftEngineerId);
    }
    setSheetOpen(false);
  };

  const handleResetSheet = () => {
    setDraftStatus('');
    setDraftType('');
    setDraftCustomerId('');
    setDraftFrom('');
    setDraftTo('');
    setDraftEngineerId('');
    onClearAll();
    setSheetOpen(false);
  };

  const activeEngineer =
    isAdmin && engineerId
      ? engineers.find((a) => String(a.id) === engineerId)
      : undefined;

  const activeCustomer = customerId
    ? customers.find((c) => String(c.id) === customerId)
    : undefined;

  const activeCount =
    (status ? 1 : 0) +
    (type ? 1 : 0) +
    (customerId ? 1 : 0) +
    (scheduledFrom ? 1 : 0) +
    (scheduledTo ? 1 : 0) +
    (isAdmin && engineerId ? 1 : 0);

  return (
    <section className="visit-filters" aria-label={t.visits.title}>
      <div className="ui-filter-bar">
        <button
          type="button"
          className={`ui-filter-trigger ${activeCount > 0 ? 'ui-filter-trigger--active' : ''}`.trim()}
          onClick={handleOpenSheet}
        >
          <SlidersHorizontal size={16} strokeWidth={1.75} aria-hidden="true" />
          <span>{t.controls.filterButton}</span>
          {activeCount > 0 ? (
            <span className="ui-filter-trigger__badge">
              {formatNumber(activeCount, locale)}
            </span>
          ) : null}
        </button>

        {status ? (
          <button
            type="button"
            className="ui-filter-tag"
            onClick={() => onStatusChange('')}
          >
            <span>{t.visits.statuses[status]}</span>
            <X size={14} strokeWidth={1.75} aria-hidden="true" />
          </button>
        ) : null}

        {type ? (
          <button
            type="button"
            className="ui-filter-tag"
            onClick={() => onTypeChange('')}
          >
            <span>{t.visits.types[type]}</span>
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

        {scheduledFrom ? (
          <button
            type="button"
            className="ui-filter-tag"
            onClick={() => onScheduledFromChange('')}
          >
            <span>
              {t.visits.filterScheduledFrom}: {scheduledFrom}
            </span>
            <X size={14} strokeWidth={1.75} aria-hidden="true" />
          </button>
        ) : null}

        {scheduledTo ? (
          <button
            type="button"
            className="ui-filter-tag"
            onClick={() => onScheduledToChange('')}
          >
            <span>
              {t.visits.filterScheduledTo}: {scheduledTo}
            </span>
            <X size={14} strokeWidth={1.75} aria-hidden="true" />
          </button>
        ) : null}

        {activeEngineer ? (
          <button
            type="button"
            className="ui-filter-tag"
            onClick={() => onEngineerChange('')}
          >
            <span>{activeEngineer.name}</span>
            <X size={14} strokeWidth={1.75} aria-hidden="true" />
          </button>
        ) : null}

        {activeCount > 0 ? (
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
            {t.visits.filterStatus}
          </span>
          <div
            className="ui-sheet-pills"
            role="group"
            aria-label={t.visits.filterStatus}
          >
            <button
              type="button"
              className={`visit-filter-chip ${draftStatus === '' ? 'visit-filter-chip--active' : ''}`.trim()}
              onClick={() => setDraftStatus('')}
              aria-pressed={draftStatus === ''}
            >
              <span>{t.visits.allStatuses}</span>
            </button>
            {STATUS_VALUES.map((st) => {
              const isActive = draftStatus === st;
              return (
                <button
                  key={st}
                  type="button"
                  className={`visit-filter-chip ${isActive ? 'visit-filter-chip--active' : ''}`.trim()}
                  onClick={() => setDraftStatus(isActive ? '' : st)}
                  aria-pressed={isActive}
                >
                  <span>{t.visits.statuses[st]}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="ui-sheet-section">
          <span className="ui-sheet-section__label">{t.visits.filterType}</span>
          <div
            className="ui-sheet-pills"
            role="group"
            aria-label={t.visits.filterType}
          >
            <button
              type="button"
              className={`visit-filter-chip ${draftType === '' ? 'visit-filter-chip--active' : ''}`.trim()}
              onClick={() => setDraftType('')}
              aria-pressed={draftType === ''}
            >
              <span>{t.visits.allTypes}</span>
            </button>
            {TYPE_VALUES.map((tp) => {
              const isActive = draftType === tp;
              return (
                <button
                  key={tp}
                  type="button"
                  className={`visit-filter-chip ${isActive ? 'visit-filter-chip--active' : ''}`.trim()}
                  onClick={() => setDraftType(isActive ? '' : tp)}
                  aria-pressed={isActive}
                >
                  <span>{t.visits.types[tp]}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="visit-filters__dates">
          <Input
            label={t.visits.filterScheduledFrom}
            type="date"
            value={draftFrom}
            onChange={(e) => setDraftFrom(e.target.value)}
            leadingIcon={<Calendar size={20} strokeWidth={1.75} />}
            dir="ltr"
          />
          <Input
            label={t.visits.filterScheduledTo}
            type="date"
            value={draftTo}
            onChange={(e) => setDraftTo(e.target.value)}
            leadingIcon={<Calendar size={20} strokeWidth={1.75} />}
            dir="ltr"
          />
        </div>

        {customers.length > 0 ? (
          <Select
            label={t.visits.filterCustomer}
            value={draftCustomerId}
            onChange={(e) => setDraftCustomerId(e.target.value)}
            leadingIcon={<Building2 size={20} strokeWidth={1.75} />}
          >
            <option value="">{t.visits.allCustomers}</option>
            {customers.map((cust) => (
              <option key={cust.id} value={String(cust.id)}>
                {cust.name}
              </option>
            ))}
          </Select>
        ) : null}

        {isAdmin ? (
          <Select
            label={t.visits.filterEngineer}
            value={draftEngineerId}
            onChange={(e) => setDraftEngineerId(e.target.value)}
            leadingIcon={<UserCheck size={20} strokeWidth={1.75} />}
          >
            <option value="">{t.visits.allEngineers}</option>
            {engineers.map((person) => (
              <option key={person.id} value={String(person.id)}>
                {person.name} ({person.role_label})
              </option>
            ))}
          </Select>
        ) : null}
      </BottomSheet>
    </section>
  );
}
