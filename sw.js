var CACHE = 'competitor-radar-v23';
var ASSETS = ['./','./index.html','./data.json','./manifest.webmanifest','./share.png',
 './icons/icon-192.png','./icons/icon-512.png','./icons/icon-512-maskable.png',
 './fonts/ntr-telugu.woff2','./fonts/ntr-latin.woff2','./fonts/ramabhadra-telugu.woff2','./fonts/ramabhadra-latin.woff2','./fonts/manrope-latin.woff2'];
self.addEventListener('message',function(e){if(e.data==='skipWaiting')self.skipWaiting()});
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(ASSETS) }).then(function () { return self.skipWaiting() }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== CACHE }).map(function (k) { return caches.delete(k) }));
  }).then(function () { return self.clients.claim() }));
});
self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  if (req.url.indexOf('data.json') >= 0) {
    e.respondWith(fetch(req).then(function (res) {
      var copy = res.clone();
      caches.open(CACHE).then(function (c) { c.put('./data.json', copy) });
      return res;
    }).catch(function () { return caches.match('./data.json') }));
    return;
  }
  if (req.mode === 'navigate') {
    e.respondWith(fetch(new Request(req.url, {cache: 'reload', credentials: 'same-origin'})).then(function (res) {
      var copy = res.clone();
      caches.open(CACHE).then(function (c) { c.put('./index.html', copy) });
      return res;
    }).catch(function () { return caches.match('./index.html') }));
    return;
  }
  e.respondWith(caches.match(req).then(function (hit) {
    var net = fetch(req).then(function (res) {
      var copy = res.clone();
      caches.open(CACHE).then(function (c) { c.put(req, copy) });
      return res;
    }).catch(function () { return hit });
    return hit || net;
  }));
});
