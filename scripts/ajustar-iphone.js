/* AJUSTAR iPHONE — roda no GitHub (num Mac) depois de "npx cap add ios".
   Coloca a versão, o ícone sem transparência (como a Apple pede), o idioma e os textos
   que o iPhone mostra ao pedir o microfone e o sensor de movimento.
     node scripts/ajustar-iphone.js <numero da montagem> */
const fs = require('fs'), path = require('path');
const n = parseInt(process.argv[2] || '', 10);
if (!(n > 0)) { console.error('ERRO: falta o número da montagem.'); process.exit(1); }
const versao = require('../package.json').version, RAIZ = path.resolve(__dirname, '..'), APP = path.join(RAIZ, 'ios', 'App');
const mudar = (arq, trocas) => {
  let t = fs.readFileSync(arq, 'utf8');
  for (const [de, para] of trocas) { if (typeof de === 'string' ? !t.includes(de) : t.search(de) < 0) { console.error(`ERRO: não encontrei em ${path.basename(arq)}: ${de}`); process.exit(1); } t = t.replace(de, para); }
  fs.writeFileSync(arq, t);
};
mudar(path.join(APP, 'App.xcodeproj', 'project.pbxproj'), [
  [/MARKETING_VERSION = [^;]+;/g, `MARKETING_VERSION = ${versao};`],
  [/CURRENT_PROJECT_VERSION = [^;]+;/g, `CURRENT_PROJECT_VERSION = ${n};`]
]);
mudar(path.join(APP, 'App', 'Info.plist'), [
  [/<key>CFBundleDevelopmentRegion<\/key>\s*<string>[^<]*<\/string>/, `<key>CFBundleDevelopmentRegion</key>
	<string>pt-BR</string>
	<key>ITSAppUsesNonExemptEncryption</key>
	<false/>
	<key>NSMicrophoneUsageDescription</key>
	<string>Usado no afinador e no medidor de som. O áudio não sai do aparelho.</string>
	<key>NSMotionUsageDescription</key>
	<string>Usado para medir inclinação e pulos e para brincar no Parque da Física.</string>`]
]);
const icones = path.join(APP, 'App', 'Assets.xcassets', 'AppIcon.appiconset');
for (const v of fs.readdirSync(icones)) fs.rmSync(path.join(icones, v));
fs.copyFileSync(path.join(RAIZ, 'assets', 'icone-iphone.png'), path.join(icones, 'icone.png'));
fs.writeFileSync(path.join(icones, 'Contents.json'), JSON.stringify({ images: [{ filename: 'icone.png', idiom: 'universal', platform: 'ios', size: '1024x1024' }], info: { author: 'xcode', version: 1 } }, null, 2));
console.log(`iPhone pronto: versão ${versao} (montagem ${n})`);
