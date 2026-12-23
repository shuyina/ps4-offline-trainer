// sw.js — PS4 Cyber Trainer Service Worker
// v2026-12-23-10
const CACHE_NAME = 'ps4-cyber-trainer-v5';
const ASSETS_TO_CACHE = [
  './',
  './index.html',
  './manifest.json',
  './bundles/index_meta.json',
  './bundles/cheats_00.json',
  './bundles/cheats_01.json',
  './bundles/cheats_02.json',
  './bundles/cheats_03.json',
  './bundles/cheats_04.json',
  './bundles/cheats_05.json',
  './bundles/cheats_06.json',
  './bundles/cheats_07.json',
  './bundles/cheats_08.json',
  './bundles/cheats_09.json',
  './payloads/WebRTE.bin',
  './webkittyjb/index.html',
  './webkittyjb/include/payloads/Bins/WebRTE.bin'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(async (cache) => {
      for (const url of ASSETS_TO_CACHE) {
        try { await cache.add(url); } catch (e) { console.warn('[SW] Skip:', url); }
      }
    }).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  let url;
  try { url = new URL(req.url); } catch (e) { return; }
  if (url.port && url.port !== '443' && url.port !== '80') return;

  event.respondWith(
    caches.match(req).then((cached) => {
      if (cached) return cached;
      return fetch(req).then((res) => {
        if (res && res.status === 200 && res.type === 'basic') {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put(req, clone)).catch(() => {});
        }
        return res;
      }).catch(() => {
        if (req.mode === 'navigate') return caches.match('./index.html');
        return new Response('Offline', { status: 503, statusText: 'Offline' });
      });
    })
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'CHECK_UPDATE') self.registration.update();
});