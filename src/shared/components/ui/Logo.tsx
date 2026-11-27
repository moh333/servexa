import { useTheme } from '../../context/ThemeContext';
import './ui.css';

export interface LogoProps {
  height?: number;
  className?: string;
  loading?: 'eager' | 'lazy';
}

export function Logo({
  height = 28,
  className = '',
  loading = 'lazy',
}: LogoProps) {
  const { resolvedTheme } = useTheme();
  const width = Math.round(height * 2);

  const fileName =
    resolvedTheme === 'dark'
      ? 'servexa-transparent-dark-2400x1200.png'
      : 'servexa-transparent-light-2400x1200.png';
  const src = `${import.meta.env.BASE_URL}brand/${fileName}`;

  return (
    <img
      src={src}
      srcSet={`${src} 2400w`}
      sizes={`${width}px`}
      width={width}
      height={height}
      alt="Servexa"
      loading={loading}
      decoding="async"
      style={{ blockSize: `${height}px`, inlineSize: 'auto' }}
      className={`ui-logo-img ${className}`.trim()}
    />
  );
}
