import { setTenant } from './storage';
import { tenantFromHost } from './tenantHost';

const TENANT_HASH_PATTERN = /^#[a-z0-9][a-z0-9_-]{1,30}$/;

/**
 * A `#code` link on the apex (servexa.site/app/#cmc) stores the tenant. On
 * a tenant's own subdomain the hostname decides, and the hash is ignored.
 */
export function captureTenantFromUrl(): string | null {
  if (typeof window === 'undefined' || tenantFromHost() !== null) {
    return null;
  }

  const { hash, pathname, search } = window.location;

  if (!TENANT_HASH_PATTERN.test(hash)) {
    return null;
  }

  const tenantCode = hash.slice(1);
  setTenant(tenantCode);
  window.history.replaceState(null, '', `${pathname}${search}`);

  return tenantCode;
}
