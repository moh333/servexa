/*
 * Shows Servexa's pushes and opens the right screen when one is tapped.
 * Loaded into the engineers' app service worker (importScripts) and
 * registered on its own by the portal. Messages arrive from FCM as data
 * only: { title, body, url, type, notification_id }.
 */
/* eslint-disable no-restricted-globals */

function readPayload(event) {
  if (!event.data) {
    return null;
  }
  try {
    const message = event.data.json();
    // FCM wraps data messages in { data: {...} }; accept a bare object too
    return message && message.data ? message.data : message;
  } catch {
    return null;
  }
}

function isAndroid() {
  return /Android/i.test((self.navigator && self.navigator.userAgent) || '');
}

self.addEventListener('push', (event) => {
  const payload = readPayload(event);
  if (!payload || !payload.title) {
    return;
  }

  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clients) => {
      // Open pages refresh their bell
      clients.forEach((client) => client.postMessage({ type: 'servexa-push', payload }));

      // Someone looking at the app right now sees the bell change; no system banner needed
      const watching = clients.some((client) => client.visibilityState === 'visible' && client.focused);
      if (watching) {
        return undefined;
      }

      const options = {
        body: payload.body || '',
        // Monochrome status-bar mark on Android (only its alpha is used)
        badge: new URL('brand/servexa-favicon-32x32.png', self.registration.scope).href,
        tag: payload.notification_id ? `servexa-${payload.notification_id}` : undefined,
        data: { url: payload.url || 'notifications', notificationId: payload.notification_id },
      };
      // Android already puts the app's mark on the left and draws `icon` as a
      // second, large thumbnail on the right: the same logo twice. Desktop
      // shows nothing but `icon`, so it keeps it.
      if (!isAndroid()) {
        options.icon = new URL('brand/servexa-app-icon-512x512.png', self.registration.scope).href;
      }

      return self.registration.showNotification(payload.title, options);
    }),
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const relative = (event.notification.data && event.notification.data.url) || '';
  const target = new URL(relative.replace(/^\/+/, ''), self.registration.scope);
  const notificationId = event.notification.data && event.notification.data.notificationId;
  if (notificationId) {
    target.searchParams.set('notification', String(notificationId));
  }

  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clients) => {
      const scope = self.registration.scope;
      const existing = clients.find((client) => client.url.startsWith(scope));
      if (existing) {
        return existing.focus().then((client) => (client && 'navigate' in client ? client.navigate(target.href) : undefined));
      }
      return self.clients.openWindow(target.href);
    }),
  );
});
