import './ui.css';

export interface SpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  label?: string;
  className?: string;
}

export function Spinner({ size = 'md', label, className = '' }: SpinnerProps) {
  return (
    <span
      role="status"
      aria-label={label}
      className={`ui-spinner ui-spinner--${size} ${className}`.trim()}
    />
  );
}
