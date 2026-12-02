import type { ReactNode } from 'react';
import './ui.css';

export interface PageHeaderProps {
  title: ReactNode;
  subtitle?: ReactNode;
  actions?: ReactNode;
  backAction?: ReactNode;
  meta?: ReactNode;
  className?: string;
}

export function PageHeader({
  title,
  subtitle,
  actions,
  backAction,
  meta,
  className = '',
}: PageHeaderProps) {
  return (
    <header className={`ui-page-header ${className}`.trim()}>
      <div className="ui-page-header__main">
        {backAction ? (
          <div className="ui-page-header__back">{backAction}</div>
        ) : null}
        <div className="ui-page-header__titles">
          <div className="ui-page-header__title-row">
            <h1 className="ui-page-header__title">{title}</h1>
            {meta ? <div className="ui-page-header__meta">{meta}</div> : null}
          </div>
          {subtitle ? (
            <div className="ui-page-header__subtitle">{subtitle}</div>
          ) : null}
        </div>
      </div>
      {actions ? (
        <div className="ui-page-header__actions">{actions}</div>
      ) : null}
    </header>
  );
}
