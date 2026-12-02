import { useId } from 'react';
import { Calendar, Clock } from 'lucide-react';
import './ui.css';

export interface DateTimePickerProps {
  label: string;
  /** Local `YYYY-MM-DDTHH:mm`, or '' when empty. */
  value: string;
  onChange: (value: string) => void;
  dateLabel: string;
  timeLabel: string;
  error?: string;
  helperText?: string;
  required?: boolean;
  disabled?: boolean;
  /** Minutes between selectable times. */
  minuteStep?: number;
}

/**
 * A date input and a time input side by side. The native combined
 * datetime-local control reorders its segments unpredictably in RTL pages;
 * here the pair follows the page direction (date first at the start) while
 * each control keeps its digits left-to-right.
 */
export function DateTimePicker({
  label,
  value,
  onChange,
  dateLabel,
  timeLabel,
  error,
  helperText,
  required = false,
  disabled = false,
  minuteStep = 5,
}: DateTimePickerProps) {
  const baseId = useId();
  const [datePart = '', timePart = ''] = value ? value.split('T') : [];
  const errorId = `${baseId}-error`;
  const helperId = `${baseId}-helper`;
  const describedBy = error ? errorId : helperText ? helperId : undefined;

  const emit = (nextDate: string, nextTime: string) => {
    if (!nextDate && !nextTime) {
      onChange('');
      return;
    }
    onChange(`${nextDate}T${nextTime || '09:00'}`);
  };

  return (
    <fieldset className="ui-field ui-datetime" disabled={disabled} aria-describedby={describedBy}>
      <legend className="ui-field__label">
        {label}
        {required ? <span aria-hidden="true"> *</span> : null}
      </legend>
      <div className="ui-datetime__row">
        <div className={`ui-input-wrapper ui-datetime__part ${error ? 'ui-input-wrapper--error' : ''}`.trim()}>
          <span className="ui-input__icon" aria-hidden="true">
            <Calendar size={18} strokeWidth={1.75} />
          </span>
          <input
            id={`${baseId}-date`}
            type="date"
            dir="ltr"
            className="ui-input ui-input--with-icon"
            aria-label={dateLabel}
            aria-invalid={Boolean(error) || undefined}
            value={datePart}
            required={required}
            onChange={(e) => emit(e.target.value, timePart)}
          />
        </div>
        <div className={`ui-input-wrapper ui-datetime__part ui-datetime__part--time ${error ? 'ui-input-wrapper--error' : ''}`.trim()}>
          <span className="ui-input__icon" aria-hidden="true">
            <Clock size={18} strokeWidth={1.75} />
          </span>
          <input
            id={`${baseId}-time`}
            type="time"
            dir="ltr"
            step={minuteStep * 60}
            className="ui-input ui-input--with-icon"
            aria-label={timeLabel}
            aria-invalid={Boolean(error) || undefined}
            value={timePart}
            required={required}
            onChange={(e) => emit(datePart, e.target.value)}
          />
        </div>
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
    </fieldset>
  );
}
