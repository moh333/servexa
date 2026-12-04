import { Link } from 'react-router-dom';
import { FileSpreadsheet, X } from 'lucide-react';
import { formatNumber, interpolate, useLocale } from '@servexa/shared';
import '../imports.css';

/** Above a list filtered to one import's records, with a way back to the full list. */
export function ImportFilterBanner({
  importId,
  onClear,
}: {
  importId: number;
  onClear: () => void;
}) {
  const { locale, t } = useLocale();
  const ti = t.portal.imports;

  return (
    <div className="portal-import-filter" role="status">
      <FileSpreadsheet size={18} strokeWidth={1.75} aria-hidden="true" />
      <span>{interpolate(ti.filterBanner, { id: formatNumber(importId, locale) })}</span>
      <Link to={`/imports/${importId}`} className="portal-import-filter__link">
        {ti.filterBannerOpen}
      </Link>
      <button type="button" className="portal-import-filter__clear" onClick={onClear}>
        <X size={14} strokeWidth={2} aria-hidden="true" />
        {ti.filterBannerClear}
      </button>
    </div>
  );
}
