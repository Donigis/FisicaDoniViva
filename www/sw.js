/* Gerado por scripts/sync-web.js: guarda o programa no aparelho para abrir sem internet (só no uso pelo navegador). */
const NOME = 'fisica-don-viva-3.0.0-742633b9d3';
const ARQUIVOS = ["./","LICENCAS.txt","css/app.css","icones/icone-192.png","icones/icone-512.png","icones/icone-iphone-180.png","index.html","js/abertura.js","js/app.js","js/core.js","js/curiosidades.js","js/extras-don.js","js/legacy-meta.js","js/legacy.js","js/marca.js","js/mod-cotidiano.js","js/mod-cotidiano2.js","js/mod-cotidiano3.js","js/mod-eletro-ondas.js","js/mod-mecanica.js","js/mod-termo-astro.js","js/tools-data.js","js/views-don.js","js/views-extra.js","lib/fontes/archivo-latin-600-normal.woff2","lib/fontes/archivo-latin-700-normal.woff2","lib/fontes/archivo-latin-800-normal.woff2","lib/fontes/atkinson-hyperlegible-latin-400-italic.woff2","lib/fontes/atkinson-hyperlegible-latin-400-normal.woff2","lib/fontes/atkinson-hyperlegible-latin-700-normal.woff2","lib/fontes/fontes.css","lib/fontes/jetbrains-mono-greek-400-normal.woff2","lib/fontes/jetbrains-mono-latin-400-normal.woff2","lib/fontes/jetbrains-mono-latin-600-normal.woff2","manifest.webmanifest"];
// Internet ruim: tenta cada arquivo até 8 vezes antes de desistir
const baixar = async (c, a) => { for (let n = 1; ; n++) try { const r = await fetch(new Request(a, { cache: 'reload' })); if (!r.ok) throw new Error(a + ': ' + r.status); return await c.put(a, r); } catch (erro) { if (n >= 8) throw erro; await new Promise(f => setTimeout(f, n * 400)); } };
self.addEventListener('install', e => e.waitUntil(caches.open(NOME).then(c => Promise.all(ARQUIVOS.map(a => baixar(c, a)))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('fisica-don-viva-') && n !== NOME).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(NOME).then(async c => await c.match(e.request, { ignoreSearch: true }) || (e.request.mode === 'navigate' && await c.match('./')) || fetch(e.request)));
});
