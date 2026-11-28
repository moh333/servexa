import type { Locale } from '../i18n';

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

export function getToken(): string | null {
  try {
    return localStorage.getItem(activeTokenKey);
  } catch {
    return null;
  }
}

export function setToken(token: string): void {
  try {
    localStorage.setItem(activeTokenKey, token);
  } catch {
    // ignore storage errors
  }
}

export function clearToken(): void {
  try {
    localStorage.removeItem(activeTokenKey);
  } catch {
    // ignore storage errors
  }
}

export function getTenant(): string | null {
  try {
    const val = localStorage.getItem(activeTenantKey);
    return val && val.trim() ? val.trim() : null;
  } catch {
    return null;
  }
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
