// Copia o site Física Viva (pasta-mãe) para celular/www e regenera FisicaViva.html (versão em arquivo único).
// Rode `npm run sync-web` sempre que alterar index.html, css/ ou js/ do site.
const fs = require('fs');
const path = require('path');

const origem = path.resolve(__dirname, '..', '..');
const destino = path.resolve(__dirname, '..', 'www');
const itens = ['index.html', 'css', 'js'];

// No repositório do GitHub só existe a pasta celular/: sem o site ao lado, www/ já é a fonte.
if (!itens.every(i => fs.existsSync(path.join(origem, i)))) {
  console.log('Site original não encontrado em ' + origem + '. Mantendo o conteúdo atual de www/.');
  process.exit(0);
}

fs.rmSync(destino, { recursive: true, force: true });
fs.mkdirSync(destino, { recursive: true });
for (const item of itens) {
  fs.cpSync(path.join(origem, item), path.join(destino, item), { recursive: true });
}
console.log('Site copiado para ' + destino);

// Arquivo único: embute o CSS e os scripts no HTML.
const ler = rel => fs.readFileSync(path.join(origem, rel), 'utf8');
const unico = ler('index.html')
  .replace(/<link rel="stylesheet" href="(css\/[^"]+)">/g, (_, rel) => `<style>\n${ler(rel)}\n</style>`)
  .replace(/<script src="(js\/[^"]+)"><\/script>/g, (_, rel) => `<script>\n${ler(rel).replace(/<\/script/gi, '<\\/script')}\n</script>`);
fs.writeFileSync(path.join(origem, 'FisicaViva.html'), unico);
console.log('FisicaViva.html regenerado (' + Math.round(unico.length / 1024) + ' KB)');
