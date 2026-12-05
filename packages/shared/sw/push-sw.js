/*
 * Shows Servexa's pushes and opens the right screen when one is tapped.
 * Loaded into the engineers' app service worker (importScripts) and
 * registered on its own by the portal. Messages arrive from FCM as data
 * only: { title, body, url, type, notification_id, count }.
 *
 * This is the one place a push is judged. If a page of the app is visible
 * the message goes to the open pages and no system notification is shown:
 * the page bumps its bell, refreshes what it shows, and one page (the
 * focused one, else the first visible) is told to show a toast. Otherwise
 * it becomes a system notification. Either way the record and the target
 * (url + ?notification=id) are the same.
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
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((all) => {
      // includeUncontrolled returns every page of the origin, the other app's too (/app/ and /portal/ share it): keep ours
      const scope = self.registration.scope;
      const clients = all.filter((client) => client.url.startsWith(scope));

      // Visibility decides, not whether the app is running: a minimised app or a background tab gets the system banner
      const visible = clients.filter((client) => client.visibilityState === 'visible');
      const toaster = visible.find((client) => client.focused) || visible[0];

      // Every open page bumps its bell; only one toasts, so two tabs do not both pop up
      clients.forEach((client) =>
        client.postMessage({ type: 'servexa-push', payload, toast: Boolean(toaster) && client.id === toaster.id }),
      );

      // Shown at the Verbose level in chrome://inspect for this worker
      console.debug('[servexa push]', {
        type: payload.type,
        notification_id: payload.notification_id,
        pages: clients.map((client) => ({ url: client.url, visibility: client.visibilityState, focused: client.focused })),
        toaster: toaster ? toaster.url : null,
        systemNotification: !toaster,
      });

      if (toaster) {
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
