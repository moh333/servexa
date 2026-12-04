import { formatNumber, interpolate, useLocale } from '@servexa/shared';
import type { ImportSummary } from '../types';

/** Rows by outcome, then what happens to each kind of record. */
export function SummaryBar({ summary }: { summary: ImportSummary }) {
  const { locale, t } = useLocale();
  const ts = t.portal.imports.preview.summary;
  const n = (value: number) => formatNumber(value, locale);

  const rowFigures: Array<{ key: string; label: string; value: number; tone: string }> = [
    { key: 'rows', label: ts.rows, value: summary.rows_total, tone: 'neutral' },
    { key: 'importable', label: ts.importable, value: summary.rows_importable, tone: 'new' },
    { key: 'duplicate', label: ts.duplicate, value: summary.rows_duplicate, tone: 'existing' },
    { key: 'invalid', label: ts.invalid, value: summary.rows_invalid, tone: 'error' },
    { key: 'conflict', label: ts.conflict, value: summary.rows_conflict, tone: 'error' },
    { key: 'skipped', label: ts.skipped, value: summary.rows_skipped, tone: 'existing' },
  ];

  const entities: Array<{ key: string; label: string; fresh: number; existing: number; existingLabel: string }> = [
    { key: 'customers', label: ts.customers, fresh: summary.customers_new, existing: summary.customers_existing, existingLabel: ts.existingCount },
    { key: 'devices', label: ts.devices, fresh: summary.devices_new, existing: summary.devices_existing, existingLabel: ts.existingCount },
    { key: 'contracts', label: ts.contracts, fresh: summary.contracts_new, existing: summary.contracts_duplicate, existingLabel: ts.duplicateCount },
  ];

  return (
    <div className="portal-import-summary">
      <dl className="portal-import-summary__rows">
        {rowFigures
          .filter((figure) => figure.key === 'rows' || figure.key === 'importable' || figure.value > 0)
          .map((figure) => (
            <div key={figure.key} className={`portal-import-summary__figure portal-import-summary__figure--${figure.tone}`}>
              <dt>{figure.label}</dt>
              <dd>{n(figure.value)}</dd>
            </div>
          ))}
      </dl>
      <dl className="portal-import-summary__entities">
        {entities.map((entity) => (
          <div key={entity.key} className="portal-import-summary__entity">
            <dt>{entity.label}</dt>
            <dd>
              <span className="portal-import-chip portal-import-chip--new">{interpolate(ts.newCount, { n: n(entity.fresh) })}</span>
              <span className="portal-import-chip portal-import-chip--existing">{interpolate(entity.existingLabel, { n: n(entity.existing) })}</span>
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
