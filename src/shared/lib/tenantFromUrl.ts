import { setTenant } from './storage';

const TENANT_HASH_PATTERN = /^#[a-z0-9][a-z0-9_-]{1,30}$/;

export function captureTenantFromUrl(): string | null {
  if (typeof window === 'undefined') {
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
