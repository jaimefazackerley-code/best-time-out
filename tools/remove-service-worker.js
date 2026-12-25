// Publish this file as sw.js to switch off offline support on every device that has it.
// It deletes only Best Time Out's saved pages, then removes itself. Forecasts, places and settings stay.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(key => key.startsWith('best-time-out/app-')).map(key => caches.delete(key))))
    .then(() => self.registration.unregister()));
});
