
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open('cheese-cache-v1').then(cache => cache.addAll([
      './',
      './index.html',
      './style.css',
      './app.js',
      './manifest.json',
      './cheese_mountains2.png',
      './cheese_lock.png'
    ]))
  );
});

self.addEventListener('fetch', event => {
  event.respondWith(
    caches.match(event.request).then(resp => resp || fetch(event.request))
  );
});
