import axios, { AxiosError } from 'axios';
import { dictionaries, type Locale } from '../i18n';
import {
  clearAllAuth,
  clearTenant,
  clearToken,
  getStoredLocale,
  getTenant,
  getToken,
  notifyAuthEvent,
} from './storage';

export interface ApiMeta {
  locale: Locale;
}

export interface ApiErrorBody {
  message?: string;
  errors?: Record<string, string[]>;
  meta?: ApiMeta;
}

const baseURL =
  (import.meta.env.VITE_API_URL as string | undefined) ||
  'https://servexa.nabda.care/api';

let currentLocale: Locale = getStoredLocale();

export const client = axios.create({
  baseURL,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
    'Accept-Language': currentLocale,
  },
});

export function setClientLocale(locale: Locale): void {
  currentLocale = locale;
  client.defaults.headers.common['Accept-Language'] = locale;
}

client.interceptors.request.use((config) => {
  const token = getToken();
  const tenant = getTenant();

  config.headers.set('Accept-Language', currentLocale);

  if (tenant && !config.headers.get('X-Tenant')) {
    config.headers.set('X-Tenant', tenant);
  }

  if (token && !config.headers.get('Authorization')) {
    config.headers.set('Authorization', `Bearer ${token}`);
  }

  return config;
});

client.interceptors.response.use(
  (response) => response,
  (error: AxiosError<ApiErrorBody>) => {
    const status = error.response?.status;
    const requestUrl = error.config?.url ?? '';
    const isLoginRequest =
      requestUrl === '/login' || requestUrl.endsWith('/login');

    if (status === 401) {
      clearToken();
      notifyAuthEvent('unauthorized');
    } else if (status === 400 || status === 404) {
      clearAllAuth();
      notifyAuthEvent('bad_tenant');
    } else if (status === 403 && isLoginRequest) {
      // Inactive tenant or rejected tenant on login: clear stored tenant and reveal field
      clearTenant();
      notifyAuthEvent('bad_tenant');
    }

    return Promise.reject(error);
  },
);

export function extractApiErrorMessage(
  err: unknown,
  fallback?: string,
): string {
  const dict = dictionaries[currentLocale];
  const resolvedFallback = fallback ?? dict.errors.unexpectedError;

  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return dict.errors.offlineError;
  }

  if (axios.isAxiosError<ApiErrorBody>(err)) {
    if (!err.response) {
      return dict.errors.offlineError;
    }

    const data = err.response.data;
    if (data?.message && typeof data.message === 'string') {
      return data.message;
    }

    if (data?.errors) {
      const firstFieldErrors = Object.values(data.errors)[0];
      if (Array.isArray(firstFieldErrors) && firstFieldErrors[0]) {
        return firstFieldErrors[0];
      }
    }
  }

  if (err instanceof Error && err.message) {
    return err.message;
  }

  return resolvedFallback;
}
