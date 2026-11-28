import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@servexa/shared/src/styles/tokens.css';
import '@servexa/shared/src/styles/base.css';
import { captureTenantFromUrl, configureClient } from '@servexa/shared';
import { App } from './App';

configureClient({
  baseURL: import.meta.env.VITE_API_URL as string,
});

captureTenantFromUrl();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
