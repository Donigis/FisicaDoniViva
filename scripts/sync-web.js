// Copia o programa (pasta de cima) para celular/www, gera o sw.js (uso sem internet pelo navegador do iPhone)
// e regenera FisicaDonViva.html (versão em um arquivo só). Rode `npm run sync-web` sempre que mudar o programa.
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const WWW = path.resolve(__dirname, '..', 'www'), MONTAR = path.resolve(__dirname, '..', '..', 'ferramentas', 'montar.js');

// No GitHub só existe a pasta celular/: sem o programa ao lado, www/ já é a fonte.
if (!fs.existsSync(MONTAR)) { console.log('Programa original não encontrado. Mantendo o conteúdo atual de www/.'); process.exit(0); }
const { RAIZ, versao, montar, arquivoUnico } = require(MONTAR);
montar(WWW, require('../package.json').version);

const listar = (dir, base = '') => fs.readdirSync(dir).sort().flatMap(n => { const a = path.join(dir, n), r = base + n; return fs.statSync(a).isDirectory() ? listar(a, r + '/') : [r]; });
const arquivos = listar(WWW), h = crypto.createHash('sha256'); for (const n of arquivos) h.update(n).update(fs.readFileSync(path.join(WWW, n)));
fs.writeFileSync(path.join(WWW, 'sw.js'), `/* Gerado por scripts/sync-web.js: guarda o programa no aparelho para abrir sem internet (só no uso pelo navegador). */
const NOME = 'fisica-don-viva-${versao}-${h.digest('hex').slice(0, 10)}';
const ARQUIVOS = ${JSON.stringify(['./', ...arquivos])};
// Internet ruim: tenta cada arquivo até 8 vezes antes de desistir
const baixar = async (c, a) => { for (let n = 1; ; n++) try { const r = await fetch(new Request(a, { cache: 'reload' })); if (!r.ok) throw new Error(a + ': ' + r.status); return await c.put(a, r); } catch (erro) { if (n >= 8) throw erro; await new Promise(f => setTimeout(f, n * 400)); } };
self.addEventListener('install', e => e.waitUntil(caches.open(NOME).then(c => Promise.all(ARQUIVOS.map(a => baixar(c, a)))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('fisica-don-viva-') && n !== NOME).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(NOME).then(async c => await c.match(e.request, { ignoreSearch: true }) || (e.request.mode === 'navigate' && await c.match('./')) || fetch(e.request)));
});
`);
console.log(`www/ pronta: ${arquivos.length} arquivos, versão ${versao}. FisicaDonViva.html: ${arquivoUnico(path.join(RAIZ, 'FisicaDonViva.html'))} KB.`);
