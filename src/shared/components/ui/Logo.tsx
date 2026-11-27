import { useLocale } from '../../context/LocaleContext';
import './ui.css';

export interface LogoProps {
  size?: number;
  variant?: 'full' | 'mark';
}

export function Logo({ size = 56, variant = 'full' }: LogoProps) {
  const { t } = useLocale();

  const mark = (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="ui-logo__mark"
      role="img"
      aria-label={t.brand.name}
    >
      {/* Rounded-square tile in primary green */}
      <rect
        x="2"
        y="2"
        width="60"
        height="60"
        rx="16"
        style={{ fill: 'var(--color-primary)' }}
      />
      <rect
        x="3"
        y="3"
        width="58"
        height="58"
        rx="15"
        style={{ stroke: 'var(--color-primary-border)', strokeOpacity: 0.35 }}
        strokeWidth="1.5"
      />
      {/* Stylized "S" formed from a service/pulse waveform line */}
      <path
        d="M44 16H25C20.5817 16 17 19.5817 17 24C17 28.4183 20.5817 32 25 32H26L29.5 24.5L34.5 39.5L38 32H39C43.4183 32 47 35.5817 47 40C47 44.4183 43.4183 48 39 48H20"
        style={{ stroke: 'var(--color-on-primary)' }}
        strokeWidth="4.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Endpoint nodes */}
      <circle
        cx="44"
        cy="16"
        r="3"
        style={{ fill: 'var(--color-on-primary)' }}
      />
      <circle
        cx="20"
        cy="48"
        r="3"
        style={{ fill: 'var(--color-on-primary)' }}
      />
    </svg>
  );

  if (variant === 'mark') {
    return mark;
  }

  return (
    <div className="ui-logo">
      {mark}
      <div className="ui-logo__text">
        <span className="ui-logo__wordmark">Servexa</span>
        <p className="ui-logo__tagline">{t.brand.tagline}</p>
      </div>
    </div>
  );
}
