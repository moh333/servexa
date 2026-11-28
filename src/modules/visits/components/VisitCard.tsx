import { Building2, Clock, Cpu } from 'lucide-react';
import { StatusBadge } from '../../../shared/components/ui';
import { useLocale } from '../../../shared/context/LocaleContext';
import type { Visit } from '../types';
import { VisitTypeBadge } from './VisitTypeBadge';
import '../visits.css';

export interface VisitCardProps {
  visit: Visit;
  onSelect: (visit: Visit) => void;
}

// oxlint-disable-next-line react/only-export-components
export function isVisitOverdue(visit: Visit): boolean {
  if (visit.status !== 'scheduled' || !visit.scheduled_at) {
    return false;
  }
  const scheduledMs = Date.parse(visit.scheduled_at);
  if (Number.isNaN(scheduledMs)) {
    return false;
  }
  return scheduledMs < Date.now();
}

// oxlint-disable-next-line react/only-export-components
export function formatScheduledTime(
  isoString: string | null | undefined,
  locale: 'ar' | 'en',
): string {
  if (!isoString) {
    return '';
  }
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) {
    return isoString;
  }
  try {
    return new Intl.DateTimeFormat(locale === 'ar' ? 'ar-EG' : 'en-GB', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  } catch {
    return isoString;
  }
}

export function VisitCard({ visit, onSelect }: VisitCardProps) {
  const { locale, t } = useLocale();
  const overdue = isVisitOverdue(visit);
  const formattedTime = formatScheduledTime(visit.scheduled_at, locale);

  return (
    <button
      type="button"
      className="visit-card"
      onClick={() => onSelect(visit)}
    >
      <div className="visit-card__header">
        <div className="visit-card__title-wrap">
          <span className="visit-card__title">
            {visit.title || visit.type_label}
          </span>
          <span className="visit-card__device">
            <Cpu size={16} strokeWidth={1.75} aria-hidden="true" />
            <span>
              {visit.device?.name ?? t.visits.fields.notSpecified}
            </span>
          </span>
          {visit.customer ? (
            <span className="visit-card__device">
              <Building2 size={16} strokeWidth={1.75} aria-hidden="true" />
              <span>{visit.customer.name}</span>
            </span>
          ) : null}
        </div>
        <StatusBadge status={visit.status} label={visit.status_label} />
      </div>

      <div className="visit-card__meta">
        <div className="visit-card__badges">
          <VisitTypeBadge type={visit.type} label={visit.type_label} />
        </div>

        <span
          className={`visit-card__time ${overdue ? 'visit-card__time--overdue' : ''}`.trim()}
        >
          <Clock size={16} strokeWidth={1.75} aria-hidden="true" />
          <span>{formattedTime}</span>
        </span>
      </div>
    </button>
  );
}
