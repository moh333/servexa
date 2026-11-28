import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@servexa/shared/src/styles/tokens.css';
import '@servexa/shared/src/styles/base.css';
import {
  Card,
  LocaleProvider,
  Logo,
  ThemeProvider,
  configureClient,
  useLocale,
} from '@servexa/shared';

configureClient({
  baseURL: import.meta.env.VITE_API_URL as string,
});

// oxlint-disable-next-line react/only-export-components
function PortalPlaceholder() {
  const { t } = useLocale();

  return (
    <div className="app-shell">
      <main
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          paddingBlock: 'var(--space-6)',
          paddingInline: 'var(--space-5)',
        }}
      >
        <Card
          style={{
            inlineSize: '100%',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            textAlign: 'center',
            gap: 'var(--space-3)',
          }}
        >
          <Logo height={48} loading="eager" />
          <h1
            style={{
              fontSize: 'var(--text-xl)',
              fontWeight: 'var(--weight-bold)',
              color: 'var(--color-text)',
            }}
          >
            {t.brand.portalTitle}
          </h1>
          <p
            style={{
              fontSize: 'var(--text-sm)',
              color: 'var(--color-text-muted)',
            }}
          >
            {t.brand.portalComingSoon}
          </p>
        </Card>
      </main>
    </div>
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeProvider>
      <LocaleProvider>
        <PortalPlaceholder />
      </LocaleProvider>
    </ThemeProvider>
  </StrictMode>,
);
