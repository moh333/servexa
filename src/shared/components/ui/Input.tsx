import { useId, useState, type InputHTMLAttributes, type ReactNode } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import './ui.css';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  helperText?: string;
  leadingIcon?: ReactNode;
  error?: string;
  showPasswordLabel?: string;
  hidePasswordLabel?: string;
}

export function Input({
  label,
  helperText,
  leadingIcon,
  error,
  type = 'text',
  id,
  className = '',
  showPasswordLabel,
  hidePasswordLabel,
  ...rest
}: InputProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const helperId = `${inputId}-helper`;
  const errorId = `${inputId}-error`;
  const isPassword = type === 'password';
  const [visible, setVisible] = useState(false);

  const effectiveType = isPassword ? (visible ? 'text' : 'password') : type;

  const wrapperClasses = [
    'ui-input-wrapper',
    error ? 'ui-input-wrapper--error' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const inputClasses = [
    'ui-input',
    leadingIcon ? 'ui-input--with-icon' : '',
    isPassword ? 'ui-input--with-toggle' : '',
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
        <label htmlFor={inputId} className="ui-field__label">
          {label}
        </label>
      ) : null}
      <div className={wrapperClasses}>
        {leadingIcon ? (
          <span className="ui-input__icon" aria-hidden="true">
            {leadingIcon}
          </span>
        ) : null}
        <input
          id={inputId}
          type={effectiveType}
          className={inputClasses}
          aria-invalid={Boolean(error) || undefined}
          aria-describedby={describedBy}
          {...rest}
        />
        {isPassword ? (
          <button
            type="button"
            className="ui-input__toggle"
            onClick={() => setVisible((prev) => !prev)}
            aria-label={visible ? hidePasswordLabel : showPasswordLabel}
          >
            {visible ? (
              <EyeOff size={20} strokeWidth={1.75} />
            ) : (
              <Eye size={20} strokeWidth={1.75} />
            )}
          </button>
        ) : null}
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
