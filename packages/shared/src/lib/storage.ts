import type { Locale } from '../i18n';
import { tenantFromHost } from './tenantHost.ts';

export const TOKEN_STORAGE_KEY = 'servexa_token';
export const TENANT_STORAGE_KEY = 'servexa_tenant';
export const LOCALE_STORAGE_KEY = 'servexa_locale';
export const THEME_STORAGE_KEY = 'servexa_theme';

export interface ConfigureStorageOptions {
  tokenKey?: string;
  tenantKey?: string;
}

let activeTokenKey = TOKEN_STORAGE_KEY;
let activeTenantKey = TENANT_STORAGE_KEY;

export function configureStorage({
  tokenKey,
  tenantKey,
}: ConfigureStorageOptions): void {
  if (tokenKey) {
    activeTokenKey = tokenKey;
  }
  if (tenantKey) {
    activeTenantKey = tenantKey;
  }
}

export type ThemeMode = 'light' | 'dark' | 'system';

export type AuthEventType = 'unauthorized' | 'bad_tenant';
type AuthEventListener = (event: AuthEventType) => void;

const listeners = new Set<AuthEventListener>();

export function subscribeAuthEvents(listener: AuthEventListener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function notifyAuthEvent(event: AuthEventType): void {
  listeners.forEach((listener) => listener(event));
}

/**
 * Tokens are kept per tenant, under `{tokenKey}:{tenant}`: a session for
 * one organization is never presented to another, and coming back to one
 * finds its session where it was left.
 */
function tokenKeyFor(tenant: string): string {
  return `${activeTokenKey}:${tenant.trim().toLowerCase()}`;
}

const migratedTokenKeys = new Set<string>();

/**
 * Before tokens were kept per tenant there was one, under the bare key,
 * for the stored tenant. It moves under that tenant's key (not the
 * hostname's: it was issued for the stored one) instead of signing
 * everyone out. A bare token with no tenant could never be used: dropped.
 */
export function migrateLegacyToken(): void {
  if (migratedTokenKeys.has(activeTokenKey)) {
    return;
  }
  migratedTokenKeys.add(activeTokenKey);
  try {
    const legacy = localStorage.getItem(activeTokenKey);
    if (legacy === null) {
      return;
    }
    const owner = storedTenant();
    if (owner && localStorage.getItem(tokenKeyFor(owner)) === null) {
      localStorage.setItem(tokenKeyFor(owner), legacy);
    }
    localStorage.removeItem(activeTokenKey);
  } catch {
    // ignore storage errors
  }
}

/** The signed-in session of the current tenant, if any. */
export function getToken(): string | null {
  migrateLegacyToken();
  const tenant = getTenant();
  if (!tenant) {
    return null;
  }
  try {
    return localStorage.getItem(tokenKeyFor(tenant));
  } catch {
    return null;
  }
}

/** Stores a token for the tenant it was issued for (the current one by default). */
export function setToken(token: string, tenant: string | null = getTenant()): void {
  migrateLegacyToken();
  if (!tenant) {
    return;
  }
  try {
    localStorage.setItem(tokenKeyFor(tenant), token);
  } catch {
    // ignore storage errors
  }
}

/** Ends the current tenant's session; other tenants' sessions stay. */
export function clearToken(): void {
  const tenant = getTenant();
  if (!tenant) {
    return;
  }
  try {
    localStorage.removeItem(tokenKeyFor(tenant));
  } catch {
    // ignore storage errors
  }
}

function storedTenant(): string | null {
  try {
    const val = localStorage.getItem(activeTenantKey);
    return val && val.trim() ? val.trim() : null;
  } catch {
    return null;
  }
}

/**
 * The tenant this page works for: the subdomain when there is one (it wins
 * and cannot be changed), otherwise the one stored at sign-in or from a
 * `#code` link.
 */
export function getTenant(): string | null {
  return tenantFromHost() ?? storedTenant();
}

export function setTenant(tenant: string): void {
  try {
    localStorage.setItem(activeTenantKey, tenant.trim());
  } catch {
    // ignore storage errors
  }
}

export function clearTenant(): void {
  try {
    localStorage.removeItem(activeTenantKey);
  } catch {
    // ignore storage errors
  }
}

export function clearAllAuth(): void {
  clearToken();
  clearTenant();
}

export function getStoredLocale(): Locale {
  try {
    const val = localStorage.getItem(LOCALE_STORAGE_KEY);
    return val === 'en' ? 'en' : 'ar';
  } catch {
    return 'ar';
  }
}

export function setStoredLocale(locale: Locale): void {
  try {
    localStorage.setItem(LOCALE_STORAGE_KEY, locale);
  } catch {
    // ignore storage errors
  }
}

export function getStoredTheme(): ThemeMode {
  try {
    const val = localStorage.getItem(THEME_STORAGE_KEY);
    if (val === 'light' || val === 'dark' || val === 'system') {
      return val;
    }
    return 'system';
  } catch {
    return 'system';
  }
}

export function setStoredTheme(theme: ThemeMode): void {
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // ignore storage errors
  }
}
