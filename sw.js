/* Мортал Калбас — офлайн-кэш (service worker) v2.64 */
var MK_CACHE = 'mk-offline-2.64';
var MK_CORE = ["apple-touch-icon.png","assets/fonts/vcrosdmonorusbyd.ttf","assets/map.jpg","assets/portraits/andrey-rubaha.png","assets/portraits/andrey-sport.png","assets/portraits/artemon.png","assets/portraits/dima-tolstyak.png","assets/portraits/egor-vinny-diesel.png","assets/portraits/gomer.png","assets/portraits/ironman.png","assets/portraits/krosh.png","assets/portraits/lyutik.png","assets/portraits/miku.png","assets/portraits/motya-spartsmen.png","assets/portraits/psych-danya.png","assets/portraits/steve.png","assets/portraits/stickman.png","assets/portraits/super-meloch.png","assets/portraits/terminator.png","assets/portraits/terror.png","assets/portraits/yozhik.png","assets/portraits/zhorik-rubaha.png","data.js","game.js","icon-192.png","icon-512.png","index.html","manifest.webmanifest","style.css"];
var MK_MEDIA_WEB = ["assets/andrey-rubaha/airkick.webm","assets/andrey-rubaha/hook.webm","assets/andrey-rubaha/kick.webm","assets/andrey-rubaha/low.webm","assets/andrey-rubaha/victory.webm","assets/andrey-sport/hook.webm","assets/andrey-sport/idle.webm","assets/andrey-sport/kick.webm","assets/andrey-sport/side.webm","assets/andrey-sport/sweep.webm","assets/andrey-sport/sweep2.webm","assets/andrey-sport/victory.webm","assets/artemon/hook.webm","assets/artemon/idle.webm","assets/artemon/kick.webm","assets/artemon/super.webm","assets/artemon/victory.webm","assets/boxes/common.png","assets/boxes/epic.png","assets/boxes/legendary.png","assets/boxes/rare.png","assets/dima-tolstyak/hook.webm","assets/dima-tolstyak/idle.webm","assets/dima-tolstyak/kick.webm","assets/dima-tolstyak/super.webm","assets/egor-vinny-diesel/hook.webm","assets/egor-vinny-diesel/idle.webm","assets/egor-vinny-diesel/kick.webm","assets/egor-vinny-diesel/low.webm","assets/egor-vinny-diesel/super.webm","assets/egor-vinny-diesel/victory.webm","assets/gomer/hook.webm","assets/gomer/idle.webm","assets/gomer/kick.webm","assets/gomer/super.webm","assets/gomer/victory.webm","assets/ironman/hook.webm","assets/ironman/idle.webm","assets/ironman/kick.webm","assets/ironman/super.webm","assets/ironman/victory.webm","assets/krosh/hook.webm","assets/krosh/idle.webm","assets/krosh/kick.webm","assets/krosh/super.webm","assets/krosh/victory.webm","assets/lyutik/hook.webm","assets/lyutik/idle.webm","assets/lyutik/kick.webm","assets/lyutik/low.webm","assets/lyutik/super.webm","assets/lyutik/victory.webm","assets/maps/map1.jpg","assets/maps/map10.jpg","assets/maps/map11.jpg","assets/maps/map12.jpg","assets/maps/map13.jpg","assets/maps/map14.jpg","assets/maps/map15.jpg","assets/maps/map16.jpg","assets/maps/map17.jpg","assets/maps/map2.jpg","assets/maps/map3.jpg","assets/maps/map4.jpg","assets/maps/map5.jpg","assets/maps/map6.jpg","assets/maps/map7.jpg","assets/maps/map8.jpg","assets/maps/map9.jpg","assets/maps/thumbs/map1.jpg","assets/maps/thumbs/map10.jpg","assets/maps/thumbs/map11.jpg","assets/maps/thumbs/map12.jpg","assets/maps/thumbs/map13.jpg","assets/maps/thumbs/map14.jpg","assets/maps/thumbs/map15.jpg","assets/maps/thumbs/map16.jpg","assets/maps/thumbs/map17.jpg","assets/maps/thumbs/map2.jpg","assets/maps/thumbs/map3.jpg","assets/maps/thumbs/map4.jpg","assets/maps/thumbs/map5.jpg","assets/maps/thumbs/map6.jpg","assets/maps/thumbs/map7.jpg","assets/maps/thumbs/map8.jpg","assets/maps/thumbs/map9.jpg","assets/miku/hook.webm","assets/miku/idle.webm","assets/miku/kick.webm","assets/miku/low.webm","assets/miku/super.webm","assets/miku/victory.webm","assets/motya-spartsmen/hook.webm","assets/motya-spartsmen/idle.webm","assets/motya-spartsmen/kick.webm","assets/motya-spartsmen/victory.webm","assets/motya-spartsmen/walk.webm","assets/psych-danya/hook.webm","assets/psych-danya/idle.webm","assets/psych-danya/kick.webm","assets/psych-danya/low.webm","assets/psych-danya/super.webm","assets/psych-danya/victory.webm","assets/splash.mp4","assets/steve/hook.webm","assets/steve/idle.webm","assets/steve/kick.webm","assets/steve/low.webm","assets/steve/super.webm","assets/steve/victory.webm","assets/stickman/hook.webm","assets/stickman/idle.webm","assets/stickman/kick.webm","assets/stickman/low.webm","assets/stickman/super.webm","assets/stickman/victory.webm","assets/super-meloch/hook.webm","assets/super-meloch/idle.webm","assets/super-meloch/kick.webm","assets/super-meloch/super.webm","assets/super-meloch/victory.webm","assets/terminator/hook.webm","assets/terminator/idle.webm","assets/terminator/kick.webm","assets/terminator/victory.webm","assets/terror/hook.webm","assets/terror/idle.webm","assets/terror/kick.webm","assets/terror/low.webm","assets/terror/super.webm","assets/terror/victory.webm","assets/yozhik/hook.webm","assets/yozhik/idle.webm","assets/yozhik/kick.webm","assets/yozhik/super.webm","assets/yozhik/victory.webm","assets/zhorik-rubaha/hook.webm","assets/zhorik-rubaha/idle.webm","assets/zhorik-rubaha/kick.webm","assets/zhorik-rubaha/low.webm","assets/zhorik-rubaha/victory.webm"];
var MK_MEDIA_IOS = ["assets/boxes/common.png","assets/boxes/epic.png","assets/boxes/legendary.png","assets/boxes/rare.png","assets/maps/map1.jpg","assets/maps/map10.jpg","assets/maps/map11.jpg","assets/maps/map12.jpg","assets/maps/map13.jpg","assets/maps/map14.jpg","assets/maps/map15.jpg","assets/maps/map16.jpg","assets/maps/map17.jpg","assets/maps/map2.jpg","assets/maps/map3.jpg","assets/maps/map4.jpg","assets/maps/map5.jpg","assets/maps/map6.jpg","assets/maps/map7.jpg","assets/maps/map8.jpg","assets/maps/map9.jpg","assets/maps/thumbs/map1.jpg","assets/maps/thumbs/map10.jpg","assets/maps/thumbs/map11.jpg","assets/maps/thumbs/map12.jpg","assets/maps/thumbs/map13.jpg","assets/maps/thumbs/map14.jpg","assets/maps/thumbs/map15.jpg","assets/maps/thumbs/map16.jpg","assets/maps/thumbs/map17.jpg","assets/maps/thumbs/map2.jpg","assets/maps/thumbs/map3.jpg","assets/maps/thumbs/map4.jpg","assets/maps/thumbs/map5.jpg","assets/maps/thumbs/map6.jpg","assets/maps/thumbs/map7.jpg","assets/maps/thumbs/map8.jpg","assets/maps/thumbs/map9.jpg","assets/splash.mp4","ios/andrey-rubaha/airkick.mp4","ios/andrey-rubaha/hook.mp4","ios/andrey-rubaha/kick.mp4","ios/andrey-rubaha/low.mp4","ios/andrey-rubaha/victory.mp4","ios/andrey-sport/hook.mp4","ios/andrey-sport/idle.mp4","ios/andrey-sport/kick.mp4","ios/andrey-sport/side.mp4","ios/andrey-sport/sweep.mp4","ios/andrey-sport/sweep2.mp4","ios/andrey-sport/victory.mp4","ios/artemon/hook.mp4","ios/artemon/idle.mp4","ios/artemon/kick.mp4","ios/artemon/super.mp4","ios/artemon/victory.mp4","ios/dima-tolstyak/hook.mp4","ios/dima-tolstyak/idle.mp4","ios/dima-tolstyak/kick.mp4","ios/dima-tolstyak/super.mp4","ios/egor-vinny-diesel/hook.mp4","ios/egor-vinny-diesel/idle.mp4","ios/egor-vinny-diesel/kick.mp4","ios/egor-vinny-diesel/low.mp4","ios/egor-vinny-diesel/super.mp4","ios/egor-vinny-diesel/victory.mp4","ios/gomer/hook.mp4","ios/gomer/idle.mp4","ios/gomer/kick.mp4","ios/gomer/super.mp4","ios/gomer/victory.mp4","ios/ironman/hook.mp4","ios/ironman/idle.mp4","ios/ironman/kick.mp4","ios/ironman/super.mp4","ios/ironman/victory.mp4","ios/krosh/hook.mp4","ios/krosh/idle.mp4","ios/krosh/kick.mp4","ios/krosh/super.mp4","ios/krosh/victory.mp4","ios/lyutik/hook.mp4","ios/lyutik/idle.mp4","ios/lyutik/kick.mp4","ios/lyutik/low.mp4","ios/lyutik/super.mp4","ios/lyutik/victory.mp4","ios/miku/hook.mp4","ios/miku/idle.mp4","ios/miku/kick.mp4","ios/miku/low.mp4","ios/miku/super.mp4","ios/miku/victory.mp4","ios/motya-spartsmen/hook.mp4","ios/motya-spartsmen/idle.mp4","ios/motya-spartsmen/kick.mp4","ios/motya-spartsmen/victory.mp4","ios/motya-spartsmen/walk.mp4","ios/psych-danya/hook.mp4","ios/psych-danya/idle.mp4","ios/psych-danya/kick.mp4","ios/psych-danya/low.mp4","ios/psych-danya/super.mp4","ios/psych-danya/victory.mp4","ios/steve/hook.mp4","ios/steve/idle.mp4","ios/steve/kick.mp4","ios/steve/low.mp4","ios/steve/super.mp4","ios/steve/victory.mp4","ios/stickman/hook.mp4","ios/stickman/idle.mp4","ios/stickman/kick.mp4","ios/stickman/low.mp4","ios/stickman/super.mp4","ios/stickman/victory.mp4","ios/super-meloch/hook.mp4","ios/super-meloch/idle.mp4","ios/super-meloch/kick.mp4","ios/super-meloch/super.mp4","ios/super-meloch/victory.mp4","ios/terminator/hook.mp4","ios/terminator/idle.mp4","ios/terminator/kick.mp4","ios/terminator/victory.mp4","ios/terror/hook.mp4","ios/terror/idle.mp4","ios/terror/kick.mp4","ios/terror/low.mp4","ios/terror/super.mp4","ios/terror/victory.mp4","ios/yozhik/hook.mp4","ios/yozhik/idle.mp4","ios/yozhik/kick.mp4","ios/yozhik/super.mp4","ios/yozhik/victory.mp4","ios/zhorik-rubaha/hook.mp4","ios/zhorik-rubaha/idle.mp4","ios/zhorik-rubaha/kick.mp4","ios/zhorik-rubaha/low.mp4","ios/zhorik-rubaha/victory.mp4"];

function mkAbs(u) { try { return new URL(u, self.location.href).href; } catch (e) { return u; } }
function mkKey(u) { try { var x = new URL(u, self.location.href); return x.origin + x.pathname; } catch (e) { return u; } }
function mkOpen() { return caches.open(MK_CACHE); }

function mkCacheOne(cache, rel) {
  var key = mkKey(rel);
  return cache.match(key).then(function (hit) {
    if (hit) return true;
    return fetch(mkAbs(rel), { cache: 'reload' }).then(function (resp) {
      if (resp && resp.ok) {
        var copy = resp.clone();
        return cache.put(key, copy).then(function () { return true; });
      }
      return false;
    }).catch(function () { return false; });
  });
}

function mkCacheList(list, onOne) {
  return mkOpen().then(function (cache) {
    var i = 0, ok = 0, total = list.length;
    function worker() {
      if (i >= list.length) return Promise.resolve();
      var rel = list[i++];
      return mkCacheOne(cache, rel).then(function (good) {
        if (good) ok++;
        if (onOne) { try { onOne(ok, total); } catch (e) {} }
        return worker();
      });
    }
    var ws = [];
    for (var k = 0; k < 4; k++) ws.push(worker());
    return Promise.all(ws).then(function () { return ok; });
  });
}

self.addEventListener('install', function (event) {
  event.waitUntil(mkCacheList(MK_CORE, null).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (event) {
  event.waitUntil(caches.keys().then(function (keys) {
    var jobs = [];
    for (var i = 0; i < keys.length; i++) {
      if (keys[i] !== MK_CACHE && keys[i].indexOf('mk-offline-') === 0) jobs.push(caches.delete(keys[i]));
    }
    return Promise.all(jobs);
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener('message', function (event) {
  var data = event.data || {};
  if (data === 'precache') data = { cmd: 'precache' };
  if (data.cmd !== 'precache') return;
  var list = data.ios ? MK_MEDIA_IOS : MK_MEDIA_WEB;
  function reply(obj) { try { if (event.source) event.source.postMessage(obj); } catch (e) {} }
  event.waitUntil(mkCacheList(list, function (done, total) {
    if (done === total || done % 4 === 0) reply({ type: 'precache-progress', done: done, total: total });
  }).then(function (ok) {
    reply({ type: 'precache-done', ok: ok, total: list.length });
  }));
});

function mkRangeResponse(req) {
  var key = mkKey(req.url);
  return mkOpen().then(function (cache) { return cache.match(key); }).then(function (hit) {
    if (!hit) return fetch(req).catch(function () { return new Response('', { status: 504, statusText: 'Offline' }); });
    return hit.blob().then(function (blob) {
      var size = blob.size;
      var m = /bytes=(\d*)-(\d*)/.exec(req.headers.get('range') || '');
      var start = 0, end = size - 1;
      if (m) {
        if (m[1] === '') { if (m[2]) start = Math.max(0, size - parseInt(m[2], 10)); }
        else { start = parseInt(m[1], 10); if (m[2]) end = Math.min(parseInt(m[2], 10), size - 1); }
      }
      if (isNaN(start) || start < 0) start = 0;
      if (isNaN(end) || end >= size) end = size - 1;
      if (start >= size || start > end) {
        return new Response('', { status: 416, statusText: 'Range Not Satisfiable', headers: { 'Content-Range': 'bytes */' + size } });
      }
      return new Response(blob.slice(start, end + 1), {
        status: 206, statusText: 'Partial Content',
        headers: {
          'Content-Type': hit.headers.get('Content-Type') || 'application/octet-stream',
          'Content-Range': 'bytes ' + start + '-' + end + '/' + size,
          'Content-Length': String(end - start + 1),
          'Accept-Ranges': 'bytes'
        }
      });
    });
  });
}

self.addEventListener('fetch', function (event) {
  var req = event.request;
  if (req.method !== 'GET') return;
  var url;
  try { url = new URL(req.url); } catch (e) { return; }
  if (url.origin !== self.location.origin) return;
  if (url.pathname.indexOf('/net/') >= 0) return;
  if (req.headers.get('range')) { event.respondWith(mkRangeResponse(req)); return; }
  var key = mkKey(req.url);
  event.respondWith(mkOpen().then(function (cache) {
    return cache.match(key).then(function (hit) {
      if (hit) return hit;
      return fetch(req).then(function (resp) {
        if (resp && resp.status === 200 && resp.type === 'basic') {
          try { cache.put(key, resp.clone()); } catch (e) {}
        }
        return resp;
      }).catch(function () {
        if (req.mode === 'navigate') {
          return cache.match(mkKey('index.html')).then(function (h) { return h || new Response('<h1>Офлайн-кэш пуст — открой игру один раз с интернетом.</h1>', { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8' } }); });
        }
        return new Response('', { status: 504, statusText: 'Offline' });
      });
    });
  }));
});
