import type { ReactNode } from 'react';
import { useLocale } from '../../context/LocaleContext';
import { formatNumber } from '../../lib/format';
import './ui.css';

export interface TabItem<K extends string = string> {
  key: K;
  label: string;
  count?: number;
  icon?: ReactNode;
}

export interface TabsProps<K extends string = string> {
  items: readonly TabItem<K>[];
  activeKey: K;
  onChange: (key: K) => void;
  ariaLabel?: string;
  className?: string;
}

export function Tabs<K extends string = string>({
  items,
  activeKey,
  onChange,
  ariaLabel,
  className = '',
}: TabsProps<K>) {
  const { locale } = useLocale();

  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={`ui-tabs ${className}`.trim()}
    >
      {items.map((item) => {
        const isActive = item.key === activeKey;
        return (
          <button
            key={item.key}
            type="button"
            role="tab"
            aria-selected={isActive}
            className={`ui-tabs__tab ${isActive ? 'ui-tabs__tab--active' : ''}`.trim()}
            onClick={() => onChange(item.key)}
          >
            {item.icon ? (
              <span className="ui-tabs__icon" aria-hidden="true">
                {item.icon}
              </span>
            ) : null}
            <span className="ui-tabs__label">{item.label}</span>
            {item.count !== undefined ? (
              <span className="ui-tabs__count">
                {formatNumber(item.count, locale)}
              </span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}
