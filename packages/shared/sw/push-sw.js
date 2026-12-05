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
 *
 * The page picked to toast must acknowledge the push within
 * WORKER.ackTimeoutMs; if it does not (it cannot read the message, it is
 * frozen, no one is listening), the system notification is shown anyway.
 *
 * Not served as written: the build (vite/pushServiceWorker.ts) replaces
 * the WORKER placeholder below with the message names and timings from
 * src/notifications/workerMessages.ts, the module the page reads them from.
 */
/* eslint-disable no-restricted-globals */

const WORKER = __SERVEXA_WORKER__;

// A new version takes over at once instead of waiting for every page to close,
// and takes control of pages opened before it: none is left uncontrolled.
self.addEventListener('install', () => {
  self.skipWaiting();
});
self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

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

/**
 * Posts the push to a page. For the page picked to toast it resolves once
 * that page acknowledges, or false if it has not within the timeout.
 */
function deliver(client, message, wantsAck) {
  if (!wantsAck) {
    try {
      client.postMessage(message);
    } catch {
      // A page closing as we post: nothing to do
    }
    return Promise.resolve(true);
  }
  return new Promise((resolve) => {
    const channel = new MessageChannel();
    const finish = (acknowledged) => {
      clearTimeout(timer);
      channel.port1.onmessage = null;
      channel.port1.close();
      resolve(acknowledged);
    };
    const timer = setTimeout(() => finish(false), WORKER.ackTimeoutMs);
    channel.port1.onmessage = (event) => {
      if (event.data && event.data.type === WORKER.messages.pushAck) {
        finish(true);
      }
    };
    try {
      client.postMessage(message, [channel.port2]);
    } catch {
      finish(false);
    }
  });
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
      const deliveries = clients.map((client) => {
        const toast = Boolean(toaster) && client.id === toaster.id;
        return deliver(client, { type: WORKER.messages.push, payload, toast }, toast);
      });

      return Promise.all(deliveries).then((results) => {
        const acknowledged = Boolean(toaster) && results[clients.indexOf(toaster)];

        // Shown at the Verbose level in chrome://inspect for this worker
        console.debug('[servexa push]', {
          type: payload.type,
          notification_id: payload.notification_id,
          pages: clients.map((client) => ({ url: client.url, visibility: client.visibilityState, focused: client.focused })),
          toaster: toaster ? toaster.url : null,
          acknowledged,
          systemNotification: !acknowledged,
        });

        if (acknowledged) {
          return undefined;
        }
        if (toaster) {
          console.warn('[servexa push] the page did not acknowledge the push; showing a system notification', toaster.url);
        }
        return showSystemNotification(payload);
      });
    }),
  );
});

function showSystemNotification(payload) {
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
}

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
