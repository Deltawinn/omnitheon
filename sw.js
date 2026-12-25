// Hors ligne : le code d'abord sur le réseau, les images gardées sur le téléphone.
// Changer le numéro d'IM quand des images de art/ sont remplacées.
const IM = 'omnitheon-images-2', V = 'omnitheon-b5-1', CODE = ['./', 'index.html', 'jeu.css', 'manifest.webmanifest', ...['app', 'ecrans', 'partie', 'combat', 'moteur', 'donnees', 'dessins', 'outils', 'sceau', 'brise', 'carrousel', 'guide', 'tutoriel', 'fx', 'son'].map(f => `js/${f}.js`), ...['cinzel-500', 'cinzel-600', 'alegreya-sans-latin-500-normal', 'alegreya-sans-latin-700-normal', 'alegreya-sans-latin-800-normal', 'alegreya-sans-latin-900-normal', 'alegreya-latin-500-italic', 'caesar-dressing-latin-400-normal'].map(f => `polices/${f}.woff2`), ...['guide/parle', 'guide/montre', 'guide/content', 'guide/pense', 'guide/salue', 'logo', 'mot', 'dos', 'marbre', 'portique', 'temple', 'sceau-thor', 'sceau-sekhmet', 'sceau-pluton', 'sol-c', 'sol-t', 'sol-a', 'cadre-c', 'cadre-t', 'cadre-a', 'cadre-artefact', 'cadre-rituel'].map(f => `art/${f}.webp`)];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(CODE)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n !== V && n !== IM).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  if (/\/(art|polices|icones)\//.test(u.pathname)) { e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).then(n => { if (n.ok) { const c = n.clone(); caches.open(IM).then(k => k.put(e.request, c)); } return n; }))); return; }
  e.respondWith(fetch(e.request).then(n => { if (n.ok) { const c = n.clone(); caches.open(V).then(k => k.put(e.request, c)); } return n; }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('index.html'))));
});
