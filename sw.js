// 에클레시아 서비스 워커: 한 번 열면 게임 파일을 저장해 두어 인터넷 없이도 열림.
// 게임을 고쳐 올릴 때는 아래 VERSION 숫자를 바꾸면 휴대폰에 새 판이 내려받아짐.
const VERSION = 'ekklesia-v139';
const FILES = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './icon-maskable-512.png', './apple-touch-icon.png'];
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // 게임 페이지: 먼저 인터넷에서 새것을 받아 보고, 안 되면 저장해 둔 것을 씀
  if (req.mode === 'navigate' || (url.origin === location.origin && url.pathname.endsWith('/index.html'))) {
    e.respondWith(fetch(req).then((r) => { const c = r.clone(); caches.open(VERSION).then((ca) => ca.put('./index.html', c)); return r; })
      .catch(() => caches.match('./index.html')));
    return;
  }
  // 그 밖의 파일(아이콘, 글꼴 등): 저장해 둔 것이 있으면 바로 쓰고, 없으면 받아서 저장
  e.respondWith(caches.match(req).then((hit) => hit || fetch(req).then((r) => {
    if (r.ok || r.type === 'opaque') { const c = r.clone(); caches.open(VERSION).then((ca) => ca.put(req, c)); }
    return r;
  }).catch(() => hit)));
});
