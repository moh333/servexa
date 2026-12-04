/**
 * The registration that receives this app's pushes: the PWA's own service
 * worker, which imports the push handler. In development there is no PWA
 * worker, so the bare push handler is registered instead.
 */
export async function appServiceWorker(): Promise<ServiceWorkerRegistration | null> {
  if (!('serviceWorker' in navigator)) {
    return null;
  }
  const base = import.meta.env.BASE_URL;
  const existing = await navigator.serviceWorker.getRegistration(base);
  if (existing) {
    return existing;
  }
  if (import.meta.env.DEV) {
    return navigator.serviceWorker.register(`${base}push-sw.js`, { scope: base });
  }
  // First visit: the PWA worker is still installing
  return Promise.race([
    navigator.serviceWorker.ready,
    new Promise<null>((resolve) => window.setTimeout(() => resolve(null), 10_000)),
  ]);
}
