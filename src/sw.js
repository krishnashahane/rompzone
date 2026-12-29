// Keeps visited games working offline. Every release has its own cache, and old ones are deleted.
const CACHE = 'rompzone-VERSION'
const BASE = FILES

self.addEventListener('install', (event) => { event.waitUntil(caches.open(CACHE).then((c) => c.addAll(BASE)).then(() => self.skipWaiting())) })
self.addEventListener('activate', (event) => { event.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k.startsWith('rompzone-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())) })

const keep = async (request, response) => { if (response.ok && response.type === 'basic') { const copy = response.clone(); const c = await caches.open(CACHE); await c.put(request, copy) } return response }
self.addEventListener('fetch', (event) => {
  const { request } = event, url = new URL(request.url)
  if (request.method !== 'GET' || url.origin !== location.origin) return
  // Files with the version of this release never change, so the saved copy is safe to use.
  if (url.searchParams.get('v') === 'VERSION') { event.respondWith(caches.match(request).then((hit) => hit ?? fetch(request).then((r) => keep(request, r)))); return }
  // Everything else comes from the network first, so nobody sees an old page.
  event.respondWith(fetch(request).then((r) => keep(request, r)).catch(async () => (await caches.match(request)) ?? (request.mode === 'navigate' ? caches.match('/offline') : Response.error())))
})
