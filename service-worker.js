var CACHE_NAME = "nsr-shell-v33";
var APP_SHELL = [
  "./",
  "./index.html",
  "./styles.css",
  "./economy.js",
  "./admanager-config.js",
  "./app.js",
  "./gameplus.js",
  "./rewarded-ads.js",
  "./progression.js",
  "./logo.svg",
  "./coin-logo.svg",
  "./manifest.webmanifest",
  "./pwa.js",
  "./community-games-data.js",
  "./games-data.js",
  "./more-games.js",
  "./coins.html",
  "./coins.js",
  "./account.html",
  "./auth.js",
  "./games.html",
  "./games-catalog.js",
  "./play.html",
  "./play.js",
  "./about.html",
  "./contact.html",
  "./privacy.html",
  "./terms.html",
  "./arcade.html",
  "./arcade.js",
  "./translator.js",
  "./assets/game-thumbs/0hh1.png",
  "./assets/game-thumbs/0hn0.png",
  "./assets/game-thumbs/2048-original.png",
  "./assets/game-thumbs/a-dark-room.png",
  "./assets/game-thumbs/hextris-official.png",
  "./games-local/2048-original/2048-master/index.html",
  "./games-local/hextris-official/hextris-master/index.html"
];

self.addEventListener("install", function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME).then(function (cache) {
      return cache.addAll(APP_SHELL);
    })
  );

  self.skipWaiting();
});

self.addEventListener("activate", function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(
        keys.map(function (key) {
          if (key !== CACHE_NAME) {
            return caches.delete(key);
          }

          return Promise.resolve();
        })
      );
    })
  );

  self.clients.claim();
});

self.addEventListener("fetch", function (event) {
  if (event.request.method !== "GET") {
    return;
  }

  var requestUrl = new URL(event.request.url);

  if (requestUrl.origin !== self.location.origin) {
    return;
  }

  if (requestUrl.pathname.indexOf("/.netlify/functions/") === 0) {
    event.respondWith(fetch(event.request, { cache: "no-store" }));
    return;
  }

  if (event.request.mode === "navigate") {
    event.respondWith(
      fetch(event.request)
        .then(function (response) {
          var responseClone = response.clone();
          caches.open(CACHE_NAME).then(function (cache) {
            cache.put(event.request, responseClone);
          });
          return response;
        })
        .catch(function () {
          return caches.match(event.request).then(function (cachedResponse) {
            return cachedResponse || caches.match("./index.html");
          });
        })
    );

    return;
  }

  event.respondWith(
    caches.match(event.request).then(function (cachedResponse) {
      if (cachedResponse) {
        return cachedResponse;
      }

      return fetch(event.request).then(function (response) {
        var responseClone = response.clone();
        caches.open(CACHE_NAME).then(function (cache) {
          cache.put(event.request, responseClone);
        });
        return response;
      });
    })
  );
});
