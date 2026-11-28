import { useState } from 'react';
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
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const width = Math.round(height * 2);

  const fileName =
    resolvedTheme === 'dark'
      ? 'servexa-transparent-dark-800x400.png'
      : 'servexa-transparent-light-800x400.png';

  const baseUrl = import.meta.env.BASE_URL.endsWith('/')
    ? import.meta.env.BASE_URL
    : `${import.meta.env.BASE_URL}/`;
  const src = `${baseUrl}brand/${fileName}`;

  if (failedSrc === src) {
    const fontSize = Math.max(18, Math.round(height * 0.56));
    return (
      <span
        className={`ui-logo-fallback ${className}`.trim()}
        style={{
          blockSize: `${height}px`,
          fontSize: `${fontSize}px`,
        }}
      >
        Servexa
      </span>
    );
  }

  return (
    <img
      src={src}
      srcSet={`${src} 800w`}
      sizes={`${width}px`}
      width={width}
      height={height}
      alt="Servexa"
      loading={loading}
      decoding="async"
      onError={() => setFailedSrc(src)}
      style={{ blockSize: `${height}px`, inlineSize: 'auto' }}
      className={`ui-logo-img ${className}`.trim()}
    />
  );
}
