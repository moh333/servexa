import { idbGet, idbPut } from './idb';

/**
 * The last good copy of what the app read, per user, so screens open with
 * no signal. Each entry records when it was saved.
 */

export interface Cached<T> {
  value: T;
  savedAt: string;
}

export async function cacheGet<T>(owner: string, key: string): Promise<Cached<T> | null> {
  try {
    return (await idbGet<Cached<T>>('cache', `${owner}:${key}`)) ?? null;
  } catch {
    return null;
  }
}

export async function cacheSet<T>(owner: string, key: string, value: T): Promise<void> {
  try {
    await idbPut('cache', { value, savedAt: new Date().toISOString() } satisfies Cached<T>, `${owner}:${key}`);
  } catch {
    // A full or unavailable store only costs the offline copy
  }
}
