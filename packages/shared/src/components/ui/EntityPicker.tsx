import { useMemo, useState, type ReactNode } from 'react';
import { Check, Search } from 'lucide-react';
import { Input } from './Input';
import { Spinner } from './Spinner';
import './ui.css';

export interface EntityPickerItem {
  id: number;
  title: string;
  subtitle?: string;
  badge?: ReactNode;
  disabled?: boolean;
}

export interface EntityPickerProps {
  items: readonly EntityPickerItem[];
  selectedIds: readonly number[];
  onChange: (nextIds: number[]) => void;
  label?: string;
  helperText?: string;
  searchPlaceholder?: string;
  emptyMessage?: string;
  loading?: boolean;
  error?: string;
  multiple?: boolean;
  disabled?: boolean;
  className?: string;
}

export function EntityPicker({
  items,
  selectedIds,
  onChange,
  label,
  helperText,
  searchPlaceholder,
  emptyMessage,
  loading = false,
  error,
  multiple = true,
  disabled = false,
  className = '',
}: EntityPickerProps) {
  const [query, setQuery] = useState<string>('');

  const filteredItems = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) {
      return items;
    }
    return items.filter(
      (item) =>
        item.title.toLowerCase().includes(trimmed) ||
        (item.subtitle && item.subtitle.toLowerCase().includes(trimmed)),
    );
  }, [items, query]);

  const selectedSet = useMemo(() => new Set(selectedIds), [selectedIds]);

  const handleToggle = (id: number) => {
    if (disabled) {
      return;
    }
    if (multiple) {
      if (selectedSet.has(id)) {
        onChange(selectedIds.filter((item) => item !== id));
      } else {
        onChange([...selectedIds, id]);
      }
    } else {
      onChange(selectedSet.has(id) ? [] : [id]);
    }
  };

  return (
    <div className={`ui-entity-picker ${className}`.trim()}>
      {label ? (
        <div className="ui-entity-picker__header">
          <span className="ui-field__label">{label}</span>
          {helperText ? (
            <span className="ui-entity-picker__helper">{helperText}</span>
          ) : null}
        </div>
      ) : null}

      {searchPlaceholder ? (
        <div className="ui-entity-picker__search">
          <Input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={searchPlaceholder}
            aria-label={searchPlaceholder}
            leadingIcon={<Search size={18} strokeWidth={1.75} />}
            disabled={disabled || loading}
          />
        </div>
      ) : null}

      <div
        className={`ui-entity-picker__list ${error ? 'ui-entity-picker__list--error' : ''}`.trim()}
        role="group"
        aria-label={label}
      >
        {loading ? (
          <div className="ui-entity-picker__state">
            <Spinner size="md" />
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="ui-entity-picker__state">
            <p className="ui-entity-picker__empty">{emptyMessage}</p>
          </div>
        ) : (
          filteredItems.map((item) => {
            const isSelected = selectedSet.has(item.id);
            return (
              <button
                key={item.id}
                type="button"
                role={multiple ? 'checkbox' : 'radio'}
                aria-checked={isSelected}
                disabled={disabled || item.disabled}
                className={`ui-entity-picker__item ${isSelected ? 'ui-entity-picker__item--selected' : ''}`.trim()}
                onClick={() => handleToggle(item.id)}
              >
                <span
                  className={`ui-entity-picker__check ${isSelected ? 'ui-entity-picker__check--checked' : ''}`.trim()}
                  aria-hidden="true"
                >
                  {isSelected ? <Check size={14} strokeWidth={2.5} /> : null}
                </span>

                <span className="ui-entity-picker__content">
                  <span className="ui-entity-picker__title">{item.title}</span>
                  {item.subtitle ? (
                    <span className="ui-entity-picker__subtitle">
                      {item.subtitle}
                    </span>
                  ) : null}
                </span>

                {item.badge ? (
                  <span className="ui-entity-picker__badge">{item.badge}</span>
                ) : null}
              </button>
            );
          })
        )}
      </div>

      {error ? (
        <p className="ui-field__error" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
