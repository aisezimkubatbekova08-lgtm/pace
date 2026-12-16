{% load static %}
const VERSION = 'pace-v2';
const PRECACHE = [
  '/offline/',
  '{% static "css/themes.css" %}', '{% static "css/main.css" %}', '{% static "css/dashboard.css" %}', '{% static "css/planner.css" %}',
  '{% static "css/habits.css" %}', '{% static "css/focus.css" %}', '{% static "css/statistics.css" %}', '{% static "css/garden.css" %}',
  '{% static "css/mood.css" %}', '{% static "css/pwa.css" %}', '{% static "css/responsive.css" %}',
  '{% static "js/main.js" %}', '{% static "js/themes.js" %}', '{% static "js/notifications.js" %}',
  '{% static "images/logo.png" %}', '{% static "images/icons/icon-192.png" %}'
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(PRECACHE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).catch(() => caches.match('/offline/')));
    return;
  }
  if (url.pathname.startsWith('/static/')) {
    e.respondWith(caches.open(VERSION).then((cache) => cache.match(req).then((hit) => {
      const net = fetch(req).then((r) => { if (r.ok) cache.put(req, r.clone()); return r; }).catch(() => hit);
      return hit || net;
    })));
  }
});

self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
    for (const c of list) { if ('focus' in c) { c.navigate('/notifications/'); return c.focus(); } }
    return self.clients.openWindow('/notifications/');
  }));
});
