// Best Time Out service worker. It lets the app open offline and does nothing else.
//
// For each release, change VERSION here and the version in index.html's <title> to the same number.
// The app is one self-contained page, so that page is the only thing saved. Forecasts and settings
// live in localStorage, which this file never touches. Other requests (weather, search, map) are ignored.
const VERSION = '19.1';
const PREFIX = 'best-time-out/app-';
const CACHE = PREFIX + VERSION;
const PAGE = self.registration.scope;
const SLOW = 5000;

async function fetchPage() {
  // no-cache: always check with the server, so GitHub's ten-minute browser cache can't hold back a release.
  const response = await fetch(PAGE, { cache: 'no-cache' });
  if (!response.ok) throw new Error('Page request failed');
  return response;
}

async function savePage(response) {
  await (await caches.open(CACHE)).put(PAGE, response);
}

self.addEventListener('install', event => {
  // Safe to take over at once: it never swaps files under an open page, and never reloads one.
  self.skipWaiting();
  event.waitUntil(fetchPage().then(async response => {
    // Both files must be the same release. If one is still on its way, fail now and the browser tries again later.
    if (!(await response.clone().text()).includes('V' + VERSION + '</title>')) throw new Error('Page is not V' + VERSION + ' yet');
    await savePage(response);
  }));
});

self.addEventListener('activate', event => {
  // Only this app's own older caches. Other projects on the same address keep theirs.
  event.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(key => key.startsWith(PREFIX) && key !== CACHE).map(key => caches.delete(key))))
    .then(() => self.clients.claim()));
});

// Newest page first. The saved copy is used only when offline, or when the connection is too slow.
async function openPage(fresh) {
  const saved = await caches.open(CACHE).then(cache => cache.match(PAGE)).catch(() => undefined);
  if (!saved) return fresh;
  return Promise.race([
    fresh.catch(() => saved),
    new Promise(resolve => setTimeout(resolve, SLOW, saved))
  ]);
}

self.addEventListener('fetch', event => {
  const { mode, method, url } = event.request;
  const page = url.split(/[?#]/)[0];
  if (mode !== 'navigate' || method !== 'GET' || (page !== PAGE && page !== PAGE + 'index.html')) return;
  const fresh = fetchPage();
  const copy = fresh.then(response => response.clone());
  event.waitUntil(copy.then(savePage).catch(() => {}));
  event.respondWith(openPage(fresh));
});

self.addEventListener('message', event => {
  if (event.data === 'version') event.ports[0]?.postMessage(VERSION);
});
