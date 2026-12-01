/* sw.js – minimaler Service Worker: nach dem ersten Laden läuft die App offline. */
"use strict";
const CACHE = "musik-kurs-v1.0.0";
const FILES = ["./", "index.html", "styles.css", "app.js", "topics.js", "topics2.js", "topics3.js", "media.js"];

self.addEventListener("install", function (e) {
  e.waitUntil(
    caches.open(CACHE)
      .then(function (c) { return c.addAll(FILES); })
      /* alle Bilder aus assets/ mit cachen (Liste kommt aus assets/manifest.json) */
      .then(function () {
        return fetch("assets/manifest.json")
          .then(function (r) { return r.json(); })
          .then(function (list) { return caches.open(CACHE).then(function (c) { return c.addAll(list); }); })
          .catch(function () { /* ohne Manifest trotzdem ok – Bilder werden on demand gecached */ });
      })
      .then(function () { return self.skipWaiting(); })
  );
});
self.addEventListener("activate", function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (k) { if (k !== CACHE) return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});
self.addEventListener("fetch", function (e) {
  if (e.request.method !== "GET") return;
  e.respondWith(
    caches.match(e.request).then(function (hit) {
      return hit || fetch(e.request).then(function (res) {
        if (res && res.ok && e.request.url.indexOf(location.origin) === 0) {
          const copy = res.clone();
          caches.open(CACHE).then(function (c) { c.put(e.request, copy); });
        }
        return res;
      });
    })
  );
});
