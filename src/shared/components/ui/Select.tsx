import {
  useId,
  type ReactNode,
  type SelectHTMLAttributes,
} from 'react';
import { ChevronDown } from 'lucide-react';
import './ui.css';

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  helperText?: string;
  leadingIcon?: ReactNode;
  error?: string;
  children: ReactNode;
}

export function Select({
  label,
  helperText,
  leadingIcon,
  error,
  id,
  className = '',
  children,
  ...rest
}: SelectProps) {
  const generatedId = useId();
  const selectId = id ?? generatedId;
  const helperId = `${selectId}-helper`;
  const errorId = `${selectId}-error`;

  const wrapperClasses = [
    'ui-select-wrapper',
    error ? 'ui-select-wrapper--error' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const selectClasses = [
    'ui-select',
    leadingIcon ? 'ui-select--with-icon' : '',
  ]
    .filter(Boolean)
    .join(' ');

  const describedBy = error
    ? errorId
    : helperText
      ? helperId
      : undefined;

  return (
    <div className="ui-field">
      {label ? (
        <label htmlFor={selectId} className="ui-field__label">
          {label}
        </label>
      ) : null}
      <div className={wrapperClasses}>
        {leadingIcon ? (
          <span className="ui-select__icon" aria-hidden="true">
            {leadingIcon}
          </span>
        ) : null}
        <select
          id={selectId}
          className={selectClasses}
          aria-invalid={Boolean(error) || undefined}
          aria-describedby={describedBy}
          {...rest}
        >
          {children}
        </select>
        <span className="ui-select__chevron" aria-hidden="true">
          <ChevronDown size={20} strokeWidth={1.75} />
        </span>
      </div>
      {error ? (
        <span id={errorId} className="ui-field__error" role="alert">
          {error}
        </span>
      ) : helperText ? (
        <span id={helperId} className="ui-field__helper">
          {helperText}
        </span>
      ) : null}
    </div>
  );
}
