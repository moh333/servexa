import { useLocale } from '../../../shared/context/LocaleContext';
import type { WarrantySegment, WarrantySummaryCounts } from '../types';
import '../warranties.css';

export interface WarrantySummaryBarProps {
  selected: WarrantySegment;
  summary: WarrantySummaryCounts | null;
  loading?: boolean;
  onSelect: (segment: WarrantySegment) => void;
}

export function WarrantySummaryBar({
  selected,
  summary,
  loading = false,
  onSelect,
}: WarrantySummaryBarProps) {
  const { locale, t } = useLocale();

  const formatCount = (n: number | undefined): string => {
    if (loading && summary === null) {
      return '—';
    }
    const val = n ?? 0;
    try {
      return new Intl.NumberFormat(
        locale === 'ar' ? 'ar-EG' : 'en-US',
      ).format(val);
    } catch {
      return String(val);
    }
  };

  const segments: readonly {
    key: WarrantySegment;
    label: string;
    count: string;
  }[] = [
    {
      key: 'expired',
      label: t.warranties.segments.expired,
      count: formatCount(summary?.expired),
    },
    {
      key: 'expiring',
      label: t.warranties.segments.expiring,
      count: formatCount(summary?.expiring_30),
    },
    {
      key: 'active',
      label: t.warranties.segments.active,
      count: formatCount(summary?.active),
    },
  ];

  return (
    <div
      className="warranty-summary-bar"
      role="tablist"
      aria-label={t.warranties.title}
    >
      {segments.map((seg) => {
        const isActive = selected === seg.key;
        return (
          <button
            key={seg.key}
            type="button"
            role="tab"
            aria-selected={isActive}
            className={`warranty-summary-segment ${isActive ? 'warranty-summary-segment--active' : ''}`.trim()}
            onClick={() => onSelect(seg.key)}
          >
            <span className="warranty-summary-segment__count">
              {seg.count}
            </span>
            <span className="warranty-summary-segment__label">
              {seg.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}
