const PUSH_WORKER = 'push-sw.js';

/**
 * The portal has no PWA worker of its own: it registers the shared push
 * handler, scoped to the portal, the first time push is used.
 */
export async function portalServiceWorker(): Promise<ServiceWorkerRegistration | null> {
  if (!('serviceWorker' in navigator)) {
    return null;
  }
  const base = import.meta.env.BASE_URL;
  const existing = await navigator.serviceWorker.getRegistration(base);
  const script = existing?.active?.scriptURL ?? existing?.installing?.scriptURL ?? existing?.waiting?.scriptURL ?? '';
  if (existing && script.endsWith(PUSH_WORKER)) {
    return existing;
  }
  await navigator.serviceWorker.register(`${base}${PUSH_WORKER}`, { scope: base });
  return navigator.serviceWorker.ready;
}
