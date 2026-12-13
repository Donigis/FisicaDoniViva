// Copia o site Física Viva (pasta-mãe) para celular/www.
// Rode `npm run sync-web` sempre que alterar index.html, css/ ou js/ do site.
const fs = require('fs');
const path = require('path');

const origem = path.resolve(__dirname, '..', '..');
const destino = path.resolve(__dirname, '..', 'www');
const itens = ['index.html', 'css', 'js'];

if (!fs.existsSync(path.join(origem, 'index.html'))) {
  console.error('Não achei o site em ' + origem + '. Usando o conteúdo atual de www/.');
  process.exit(0);
}

fs.rmSync(destino, { recursive: true, force: true });
fs.mkdirSync(destino, { recursive: true });
for (const item of itens) {
  fs.cpSync(path.join(origem, item), path.join(destino, item), { recursive: true });
}
console.log('Site copiado para ' + destino);
