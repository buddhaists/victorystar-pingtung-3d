/*! © 2026 David Kao. Licensed under CC BY-NC-ND 4.0. SPDX-License-Identifier: CC-BY-NC-ND-4.0 */
/* 離線快取：安裝時預先存下全部檔案。修改任何檔案後，請更新 VERSION 讓使用者取得新版。 */
const VERSION = 'v1.1.1', CACHE = 'victorystar-' + VERSION;
const FILES = [
  './', './index.html', './manifest.json', './css/style.css',
  './js/main.js', './js/audio.js', './js/narrator.js', './js/data/map-data.js',
  './js/ui/panels.js', './js/ui/instruments.js', './js/ui/minimap.js',
  './js/content/tour.js', './js/content/people.js', './js/content/objects.js', './js/content/learning.js', './js/content/structure.js',
  './js/world/index.js', './js/world/builder.js', './js/world/textures.js', './js/world/sky.js', './js/world/houses.js', './js/world/city.js', './js/world/landmarks.js', './js/world/nature.js', './js/world/people.js', './js/world/vehicles.js', './js/world/studio.js',
  './vendor/three/three.module.min.js', './vendor/three/three.core.min.js', './vendor/three/addons/OrbitControls.js', './vendor/tone/Tone.js',
  './icons/icon.svg', './icons/icon-192.png', './icons/icon-512.png', './icons/icon-maskable-512.png',
];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('victorystar-') && n !== CACHE).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin || !u.href.startsWith(self.registration.scope)) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE), hit = await c.match(e.request, { ignoreSearch: true }); if (hit) return hit;
    try { return await fetch(e.request); } catch (err) { if (e.request.mode === 'navigate') return (await c.match('./index.html')) || Response.error(); throw err; }
  })());
});
