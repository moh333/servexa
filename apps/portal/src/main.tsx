import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@servexa/shared/src/styles/tokens.css';
import '@servexa/shared/src/styles/base.css';
import {
  captureTenantFromUrl,
  configureClient,
  configurePush,
  configureStorage,
} from '@servexa/shared';
import { App } from './app/App';
import { portalServiceWorker } from './modules/notifications';

configureStorage({
  tokenKey: 'servexa_portal_token',
  tenantKey: 'servexa_portal_tenant',
});

configureClient({
  baseURL: import.meta.env.VITE_API_URL as string,
});

captureTenantFromUrl();

configurePush({ app: 'portal', serviceWorker: portalServiceWorker });

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
