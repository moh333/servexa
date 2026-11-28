import type { ReactNode } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { useLocale } from '../../context/LocaleContext';
import { formatNumber, interpolate } from '../../lib/format';
import './ui.css';

export type DataTableAlign = 'start' | 'center' | 'end';

export type DataTableSortDirection = 'asc' | 'desc';

export interface DataTableSortState {
  key: string;
  direction: DataTableSortDirection;
}

export interface DataTableColumn<T> {
  key: string;
  header: ReactNode;
  render: (row: T, index: number) => ReactNode;
  width?: string;
  align?: DataTableAlign;
  sortable?: boolean;
}

export interface DataTablePagination {
  currentPage: number;
  lastPage: number;
  total?: number;
  onPageChange: (page: number) => void;
}

export interface DataTableProps<T> {
  columns: readonly DataTableColumn<T>[];
  rows: readonly T[];
  rowKey?: (row: T, index: number) => string | number;
  loading?: boolean;
  emptyState?: ReactNode;
  sort?: DataTableSortState | null;
  onSortChange?: (nextSort: DataTableSortState) => void;
  pagination?: DataTablePagination | null;
  className?: string;
}

const SKELETON_ROWS = [0, 1, 2, 3, 4] as const;

export function DataTable<T>({
  columns,
  rows,
  rowKey,
  loading = false,
  emptyState,
  sort,
  onSortChange,
  pagination,
  className = '',
}: DataTableProps<T>) {
  const { dir, locale, t } = useLocale();

  const PrevIcon = dir === 'rtl' ? ChevronRight : ChevronLeft;
  const NextIcon = dir === 'rtl' ? ChevronLeft : ChevronRight;

  const handleHeaderSort = (colKey: string) => {
    if (!onSortChange) {
      return;
    }
    if (sort?.key === colKey) {
      onSortChange({
        key: colKey,
        direction: sort.direction === 'asc' ? 'desc' : 'asc',
      });
    } else {
      onSortChange({
        key: colKey,
        direction: 'asc',
      });
    }
  };

  const getRowKey = (row: T, index: number): string | number => {
    if (rowKey) {
      return rowKey(row, index);
    }
    if (
      row &&
      typeof row === 'object' &&
      'id' in row &&
      (typeof (row as { id: unknown }).id === 'number' ||
        typeof (row as { id: unknown }).id === 'string')
    ) {
      return (row as { id: number | string }).id;
    }
    return index;
  };

  return (
    <div className={`ui-datatable-card ${className}`.trim()}>
      <div className="ui-datatable-scroll">
        <table className="ui-datatable">
          <thead className="ui-datatable__head">
            <tr>
              {columns.map((col) => {
                const align = col.align ?? 'start';
                const isSortable = Boolean(onSortChange) && col.sortable !== false;
                const isSorted = sort?.key === col.key;
                const ariaSort = isSorted
                  ? sort?.direction === 'asc'
                    ? 'ascending'
                    : 'descending'
                  : isSortable
                    ? 'none'
                    : undefined;

                return (
                  <th
                    key={col.key}
                    scope="col"
                    aria-sort={ariaSort}
                    style={col.width ? { inlineSize: col.width } : undefined}
                    className={`ui-datatable__th ui-datatable__cell--${align}`}
                  >
                    {isSortable ? (
                      <button
                        type="button"
                        className={`ui-datatable__sort-btn ${isSorted ? 'ui-datatable__sort-btn--active' : ''}`.trim()}
                        onClick={() => handleHeaderSort(col.key)}
                      >
                        <span>{col.header}</span>
                        <span
                          className="ui-datatable__sort-icon"
                          aria-hidden="true"
                        >
                          {isSorted ? (
                            sort?.direction === 'asc' ? (
                              <ArrowUp size={14} strokeWidth={1.75} />
                            ) : (
                              <ArrowDown size={14} strokeWidth={1.75} />
                            )
                          ) : (
                            <ArrowUpDown size={14} strokeWidth={1.75} />
                          )}
                        </span>
                      </button>
                    ) : (
                      <span className="ui-datatable__th-label">
                        {col.header}
                      </span>
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>

          <tbody
            className="ui-datatable__body"
            aria-busy={loading || undefined}
          >
            {loading ? (
              SKELETON_ROWS.map((rowIdx) => (
                <tr key={`sk-${rowIdx}`} className="ui-datatable__row">
                  {columns.map((col) => {
                    const align = col.align ?? 'start';
                    return (
                      <td
                        key={col.key}
                        className={`ui-datatable__td ui-datatable__cell--${align}`}
                      >
                        <div className="ui-datatable__skeleton" />
                      </td>
                    );
                  })}
                </tr>
              ))
            ) : rows.length === 0 ? (
              <tr>
                <td
                  colSpan={columns.length}
                  className="ui-datatable__empty-cell"
                >
                  {emptyState ?? (
                    <div className="ui-datatable__empty-default">
                      {t.portal.table.emptyDefault}
                    </div>
                  )}
                </td>
              </tr>
            ) : (
              rows.map((row, rowIdx) => (
                <tr
                  key={getRowKey(row, rowIdx)}
                  className="ui-datatable__row"
                >
                  {columns.map((col) => {
                    const align = col.align ?? 'start';
                    return (
                      <td
                        key={col.key}
                        className={`ui-datatable__td ui-datatable__cell--${align}`}
                      >
                        {col.render(row, rowIdx)}
                      </td>
                    );
                  })}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {pagination && pagination.lastPage > 1 ? (
        <footer
          className="ui-datatable__pagination"
          aria-label={t.portal.table.paginationAria}
        >
          <span className="ui-datatable__page-info">
            {interpolate(t.portal.table.pageOf, {
              current: formatNumber(pagination.currentPage, locale),
              last: formatNumber(pagination.lastPage, locale),
            })}
          </span>

          <div className="ui-datatable__page-controls">
            <button
              type="button"
              className="ui-datatable__page-btn"
              disabled={loading || pagination.currentPage <= 1}
              onClick={() =>
                pagination.onPageChange(pagination.currentPage - 1)
              }
              aria-label={t.portal.table.previousPage}
            >
              <PrevIcon size={16} strokeWidth={1.75} aria-hidden="true" />
              <span>{t.portal.table.previousPage}</span>
            </button>

            <button
              type="button"
              className="ui-datatable__page-btn"
              disabled={
                loading || pagination.currentPage >= pagination.lastPage
              }
              onClick={() =>
                pagination.onPageChange(pagination.currentPage + 1)
              }
              aria-label={t.portal.table.nextPage}
            >
              <span>{t.portal.table.nextPage}</span>
              <NextIcon size={16} strokeWidth={1.75} aria-hidden="true" />
            </button>
          </div>
        </footer>
      ) : null}
    </div>
  );
}
