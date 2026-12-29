// Kocie oko: działanie bez internetu i odbiór „Udostępnij”. Po każdej zmianie plików podbij numer wersji.
const CACHE = 'kocieoko-v7';
// czytnik napisów: pobierany raz (zmień numer, gdy podmienisz pliki w ocr/)
const OCR = 'kocieoko-ocr-1';
const PLIKI = ['./', 'index.html', 'style.css?v=6', 'mowa.js?v=6', 'stabil.js?v=6', 'czytnik.js?v=6', 'app.js?v=6', 'dodaj.js?v=6', 'manifest.webmanifest', 'ikona-192.png', 'kocie-oko.webp', 'kawa-qr.png', ...[400, 500, 600].flatMap(w => [`geist-latin-${w}-normal.woff2`, `geist-latin-ext-${w}-normal.woff2`])];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => Promise.all(PLIKI.map(u => c.add(new Request(u, { cache: 'reload' })).catch(() => {})))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('kocieoko-') && x !== CACHE && x !== OCR && x !== 'kocieoko-udost').map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (u.origin !== location.origin) return;
  if (e.request.method === 'POST' && u.searchParams.has('udostepnij')) {
    e.respondWith((async () => {
      try { const f = await e.request.formData(), c = await caches.open('kocieoko-udost'), o = f.get('obraz'); if (o && o.size) await c.put('obraz', new Response(o)); else await c.put('dane', new Response(JSON.stringify({ title: f.get('title') || '', text: f.get('text') || '', url: f.get('url') || '' }))); } catch (x) { /* otworzy się zwykły początek */ }
      return Response.redirect('./#udostepnione', 303);
    })()); return;
  }
  if (e.request.method !== 'GET') return;
  if (/tesseract|traineddata|worker\.min|pdf\.min/.test(u.pathname)) { e.respondWith(caches.open(OCR).then(c => c.match(e.request).then(m => m || fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; })))); return; }
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(r => { if (r.ok) { const k = r.clone(); caches.open(CACHE).then(c => c.put(e.request, k)); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('./'))));
});
