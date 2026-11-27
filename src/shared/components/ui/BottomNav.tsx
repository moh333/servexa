import type { ReactNode } from 'react';
import './ui.css';

export interface BottomNavItem {
  key: string;
  label: string;
  icon: ReactNode;
  active?: boolean;
  disabled?: boolean;
  onSelect?: () => void;
}

export interface BottomNavProps {
  items: readonly [
    BottomNavItem,
    BottomNavItem,
    BottomNavItem,
    BottomNavItem,
    BottomNavItem,
  ];
  ariaLabel?: string;
}

export function BottomNav({ items, ariaLabel }: BottomNavProps) {
  return (
    <nav className="ui-bottom-nav" aria-label={ariaLabel}>
      {items.map((item) => {
        const classes = [
          'ui-bottom-nav__item',
          item.active ? 'ui-bottom-nav__item--active' : '',
        ]
          .filter(Boolean)
          .join(' ');

        return (
          <button
            key={item.key}
            type="button"
            className={classes}
            onClick={item.onSelect}
            disabled={item.disabled}
            aria-current={item.active ? 'page' : undefined}
          >
            <span className="ui-bottom-nav__icon-wrap" aria-hidden="true">
              {item.icon}
            </span>
            <span>{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
}
