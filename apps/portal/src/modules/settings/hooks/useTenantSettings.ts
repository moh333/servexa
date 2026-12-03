import { useEffect, useSyncExternalStore } from 'react';
import { getSettings } from '../api/settings.api';
import type { TenantSettings } from '../types';

/** The API's default, used until the tenant's own value has loaded. */
export const DEFAULT_CONTRACT_ALERT_DAYS = 30;

let current: TenantSettings | null = null;
let inFlight: Promise<TenantSettings> | null = null;
const listeners = new Set<() => void>();

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function snapshot(): TenantSettings | null {
  return current;
}

/** Shares freshly saved settings with every screen that shows them. */
export function setTenantSettings(next: TenantSettings | null): void {
  current = next;
  listeners.forEach((listener) => listener());
}

/** Loads the settings once at a time; concurrent callers share the request. */
export function loadTenantSettings(): Promise<TenantSettings> {
  inFlight ??= getSettings()
    .then((settings) => {
      setTenantSettings(settings);
      return settings;
    })
    .finally(() => {
      inFlight = null;
    });
  return inFlight;
}

/**
 * The tenant's settings, shared across screens. Each screen that mounts
 * revalidates them, so a change made elsewhere shows on the next visit.
 * Null until the first load completes.
 */
export function useTenantSettings(): TenantSettings | null {
  const settings = useSyncExternalStore(subscribe, snapshot);

  useEffect(() => {
    loadTenantSettings().catch(() => undefined);
  }, []);

  return settings;
}

/** Days before expiry that a contract counts as expiring. */
export function useContractAlertDays(): number {
  return useTenantSettings()?.contract_alert_days ?? DEFAULT_CONTRACT_ALERT_DAYS;
}
