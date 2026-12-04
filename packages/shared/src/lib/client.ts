import axios, { AxiosError } from 'axios';
import { dictionaries, type Locale } from '../i18n';
import { authEffectOf, isForbiddenStatus } from './authPolicy';
import {
  clearAllAuth,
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
  /** Machine-readable reason, e.g. a tenant failure. */
  code?: string;
}

export interface ParsedApiError {
  message: string;
  errors: Record<string, string[]>;
}

export interface ConfigureClientOptions {
  baseURL: string;
}

let currentLocale: Locale = getStoredLocale();

export const client = axios.create({
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
    'Accept-Language': currentLocale,
  },
});

export function configureClient({ baseURL }: ConfigureClientOptions): void {
  client.defaults.baseURL = baseURL;
}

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
    const effect = authEffectOf(status, error.response?.data?.code);

    // A 403, or any 400/404 that is not a tenant failure, leaves the session alone
    if (effect === 'sign_out') {
      clearToken();
      notifyAuthEvent('unauthorized');
    } else if (effect === 'bad_tenant') {
      clearAllAuth();
      notifyAuthEvent('bad_tenant');
    }

    return Promise.reject(error);
  },
);

/** The request was understood and refused: signed in, but not allowed. */
export function isForbiddenError(err: unknown): boolean {
  return axios.isAxiosError(err) && isForbiddenStatus(err.response?.status);
}

export function apiError(err: unknown, fallback?: string): ParsedApiError {
  const dict = dictionaries[currentLocale];
  const resolvedFallback = fallback ?? dict.errors.unexpectedError;

  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return {
      message: dict.errors.offlineError,
      errors: {},
    };
  }

  if (axios.isAxiosError<ApiErrorBody>(err)) {
    if (!err.response) {
      return {
        message: dict.errors.offlineError,
        errors: {},
      };
    }

    const data = err.response.data;
    const fieldErrors =
      data?.errors && typeof data.errors === 'object' ? data.errors : {};

    if (data?.message && typeof data.message === 'string') {
      return {
        message: data.message,
        errors: fieldErrors,
      };
    }

    const firstFieldErrors = Object.values(fieldErrors)[0];
    if (Array.isArray(firstFieldErrors) && firstFieldErrors[0]) {
      return {
        message: firstFieldErrors[0],
        errors: fieldErrors,
      };
    }
  }

  if (err instanceof Error && err.message) {
    return {
      message: err.message,
      errors: {},
    };
  }

  return {
    message: resolvedFallback,
    errors: {},
  };
}

export function extractApiErrorMessage(
  err: unknown,
  fallback?: string,
): string {
  return apiError(err, fallback).message;
}
