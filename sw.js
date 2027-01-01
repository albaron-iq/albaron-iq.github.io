// عامل الخدمة: يخلي الموقع يفتح بسرعة حتى ع النت الضعيف
// الصور والملفات الثابتة: من الذاكرة فوراً وتتحدث بالخلفية. الصفحة والبيانات: من النت، وإذا تأخر النت أكثر من 3 ثواني نعرض آخر نسخة محفوظة
const CACHE = 'albaron-v34', IMGC = 'albaron-img-v34';
self.addEventListener('install', (e) => { self.skipWaiting(); });
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE && k !== IMGC).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
const put = (name, req, r) => { if (r && r.ok && r.type !== 'opaque') { const cp = r.clone(); caches.open(name).then((c) => c.put(req, cp)); } return r; };
const keyOf = (url) => { const u = new URL(url); if (u.pathname.includes('/data/')) { u.searchParams.delete('t'); } return u.toString(); };
self.addEventListener('fetch', (e) => {
  const req = e.request; if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const font = url.host === 'fonts.gstatic.com' || url.host === 'fonts.googleapis.com';
  if (url.origin !== location.origin && !font) return;
  const p = url.pathname;
  if (font || /\/(img|clean|studio|studio_t|studio_n|studio_nt)\//.test(p) || /\.(png|jpe?g|webp|svg|woff2?)$/.test(p)) {
    // صور وخطوط: من الذاكرة أولاً
    e.respondWith(caches.match(req).then((hit) => hit || fetch(req).then((r) => put(IMGC, req, r))));
    return;
  }
  if (/\.(js|css|webmanifest)$/.test(p)) {
    // سكربتات: من الذاكرة فوراً وتتحدث للمرة الجاية
    e.respondWith(caches.match(req).then((hit) => { const net = fetch(req).then((r) => put(CACHE, req, r)).catch(() => hit); if (hit) { e.waitUntil(net); return hit; } return net; }));
    return;
  }
  // الصفحة والبيانات: النت أولاً، وإذا تأخر نرجع للمحفوظ
  const key = keyOf(req.url);
  e.respondWith(new Promise((resolve) => {
    let done = false; const fin = (r) => { if (!done && r) { done = true; resolve(r); } };
    const net = fetch(req).then((r) => { if (r.ok) { const cp = r.clone(); caches.open(CACHE).then((c) => c.put(key, cp)); } return r; });
    net.then(fin).catch(() => caches.match(key).then((h) => fin(h || Response.error())));
    setTimeout(() => caches.match(key).then((h) => fin(h)), 3000);
    e.waitUntil(net.catch(() => {}));
  }));
});
