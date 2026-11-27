import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './shared/styles/base.css';
import { captureTenantFromUrl } from './shared/lib/tenantFromUrl';
import { App } from './app/App';

captureTenantFromUrl();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
