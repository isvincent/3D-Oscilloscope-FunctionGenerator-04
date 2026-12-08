const SCOPE = new URL(self.registration.scope);
const CACHE_PREFIX = `lab-pwa:${SCOPE.pathname}:`;
const CACHE_NAME = `${CACHE_PREFIX}998c45a5ec2c`;
const ENTRY = new URL('./index.html', SCOPE);
const APP_FILES = [
  "./index.html",
  "./manifest.webmanifest",
  "./assets/css/lab.css",
  "./assets/css/tailwind.css",
  "./assets/icons/apple-touch-icon.png",
  "./assets/icons/icon-192.png",
  "./assets/icons/icon-512.png",
  "./assets/icons/maskable-512.png",
  "./assets/js/app.js",
  "./assets/js/layout.js",
  "./assets/js/pwa.js",
  "./assets/vendor/gsap.min.js",
  "./assets/vendor/OrbitControls.js",
  "./assets/vendor/three.min.js",
  "./assets/vendor/Tone.js"
];
const APP_URLS = new Set(APP_FILES.map((file) => new URL(file, SCOPE).href));

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    await cache.addAll([...APP_URLS].map((url) => new Request(url, { cache: 'reload' })));
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter((name) => name.startsWith(CACHE_PREFIX) && name !== CACHE_NAME)
      .map((name) => caches.delete(name)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  const url = new URL(event.request.url);
  if (url.origin !== SCOPE.origin) return;

  const isEntry = event.request.mode === 'navigate'
    && (url.pathname === SCOPE.pathname || url.pathname === ENTRY.pathname);
  const cacheKey = isEntry ? ENTRY.href : url.href;
  if (!APP_URLS.has(cacheKey)) return;

  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    return (await cache.match(cacheKey)) || fetch(event.request);
  })());
});
