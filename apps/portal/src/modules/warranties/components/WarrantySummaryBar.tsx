import {
  formatNumber,
  selectPlural,
  useLocale,
} from '@servexa/shared';
import type { DeviceWarrantySummary } from '../../devices';
import {
  WARRANTY_SEGMENTS,
  segmentCount,
  type WarrantySegment,
} from '../types';

export interface WarrantySummaryBarProps {
  summary: DeviceWarrantySummary | null;
  /** The window the expiring count used, from the summary's own response. */
  alertDays: number | null;
  active: WarrantySegment;
  onSelect: (segment: WarrantySegment) => void;
}

export function WarrantySummaryBar({
  summary,
  alertDays,
  active,
  onSelect,
}: WarrantySummaryBarProps) {
  const { locale, t } = useLocale();
  const tw = t.portal.warrantiesWorklist;

  const label = (segment: WarrantySegment): string => {
    if (segment === 'expiring') {
      return alertDays !== null
        ? selectPlural(tw.segments.expiringWithin, alertDays, locale)
        : tw.segmentHints.expiring;
    }
    return tw.segments[segment];
  };

  return (
    <div className="portal-warranty-summary" role="group" aria-label={tw.summaryAria}>
      {WARRANTY_SEGMENTS.map((segment) => {
        const selected = segment === active;
        return (
          <button
            key={segment}
            type="button"
            className={`portal-warranty-summary__segment portal-warranty-summary__segment--${segment}${
              selected ? ' is-selected' : ''
            }`}
            aria-pressed={selected}
            title={tw.segmentHints[segment]}
            onClick={() => onSelect(segment)}
          >
            <span className="portal-warranty-summary__count">
              {summary ? formatNumber(segmentCount(summary, segment), locale) : '—'}
            </span>
            <span className="portal-warranty-summary__label">{label(segment)}</span>
          </button>
        );
      })}
    </div>
  );
}
