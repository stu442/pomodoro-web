// Service Worker for PWA Push Notifications

// Handle push events
self.addEventListener('push', function(event) {
  console.log('[SW] Push event received', event);

  let data = {};
  
  try {
    if (event.data) {
      data = event.data.json();
    }
  } catch (error) {
    console.error('[SW] Error parsing push data:', error);
    // Fallback data
    data = {
      title: '🍅 Pomodoro Timer',
      body: 'Your session is complete!',
      icon: '/favicon/android-icon-192x192.png',
      badge: '/favicon/favicon-96x96.png'
    };
  }

  const options = {
    body: data.body || 'Your session is complete!',
    icon: data.icon || '/favicon/android-icon-192x192.png',
    badge: data.badge || '/favicon/favicon-96x96.png',
    vibrate: [200, 100, 200],
    data: data.data || {},
    actions: data.actions || [
      {
        action: 'open',
        title: 'Open App'
      },
      {
        action: 'dismiss',
        title: 'Dismiss'
      }
    ],
    requireInteraction: true, // Keep notification until user interacts
    silent: false
  };

  event.waitUntil(
    self.registration.showNotification(data.title || '🍅 Pomodoro Timer', options)
  );
});

// Handle notification click events
self.addEventListener('notificationclick', function(event) {
  console.log('[SW] Notification click received', event);

  event.notification.close();

  if (event.action === 'dismiss') {
    // Just close the notification
    return;
  }

  // Open or focus the app
  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function(clientList) {
      // If app is already open, focus it
      for (let i = 0; i < clientList.length; i++) {
        const client = clientList[i];
        if (client.url.includes(location.origin)) {
          return client.focus();
        }
      }
      
      // If app is not open, open it
      if (clients.openWindow) {
        let url = '/';
        
        // Handle specific actions
        if (event.action === 'start_break') {
          url = '/?action=start_break';
        } else if (event.action === 'start_work') {
          url = '/?action=start_work';
        }
        
        return clients.openWindow(url);
      }
    })
  );
});

// Handle background sync (optional for offline functionality)
self.addEventListener('sync', function(event) {
  console.log('[SW] Background sync event', event);
  
  if (event.tag === 'timer-sync') {
    event.waitUntil((async () => {
      // Could implement offline timer sync here
      console.log('[SW] Timer sync requested')
    })());
  }
});

import { precacheAndRoute, cleanupOutdatedCaches } from 'workbox-precaching';
import { registerRoute } from 'workbox-routing';
import { CacheFirst, StaleWhileRevalidate } from 'workbox-strategies';
import { ExpirationPlugin } from 'workbox-expiration';

// Clean up any old caches
cleanupOutdatedCaches();

// Precache and route requests using the Workbox manifest
precacheAndRoute(self.__WB_MANIFEST);

// Runtime caching strategies
registerRoute(
  ({ url }) => url.pathname.startsWith('/sounds/'),
  new CacheFirst({
    cacheName: 'sounds',
    plugins: [
      new ExpirationPlugin({
        maxEntries: 30,
        maxAgeSeconds: 60 * 60 * 24 * 365, // 1 year
      }),
    ],
  })
);

registerRoute(
  ({ url }) => url.pathname.startsWith('/background/'),
  new CacheFirst({
    cacheName: 'backgrounds',
    plugins: [
      new ExpirationPlugin({
        maxEntries: 50,
        maxAgeSeconds: 60 * 60 * 24 * 90, // 3 months
      }),
    ],
  })
);

registerRoute(
  ({ url }) => url.pathname.startsWith('/3d/'),
  new CacheFirst({
    cacheName: 'assets-3d',
    plugins: [
      new ExpirationPlugin({
        maxEntries: 30,
        maxAgeSeconds: 60 * 60 * 24 * 30, // 1 month
      }),
    ],
  })
);

registerRoute(
  ({ url }) => url.pathname.startsWith('/favicon/'),
  new StaleWhileRevalidate({
    cacheName: 'favicons',
    plugins: [
      new ExpirationPlugin({
        maxEntries: 50,
        maxAgeSeconds: 60 * 60 * 24 * 365, // 1 year
      }),
    ],
  })
);