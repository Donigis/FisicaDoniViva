/* AJUSTAR ANDROID — roda no GitHub depois de "npx cap add android".
   Coloca a versão, a permissão do microfone (afinador e medidor de som) e a assinatura fixa,
   que deixa cada versão nova instalar por cima da anterior sem perder o progresso.
   A chave vem dos segredos do GitHub (CHAVE_ARQUIVO e CHAVE_SENHA) e não fica no repositório.
     node scripts/ajustar-android.js <numero da montagem> */
const fs = require('fs'), path = require('path');
const n = parseInt(process.argv[2] || '', 10);
if (!(n > 0)) { console.error('ERRO: falta o número da montagem.'); process.exit(1); }
const versao = require('../package.json').version, APP = path.resolve(__dirname, '..', 'android', 'app');
const mudar = (rel, trocas) => {
  const arq = path.join(APP, rel); let t = fs.readFileSync(arq, 'utf8');
  for (const [de, para] of trocas) { if (typeof de === 'string' ? !t.includes(de) : t.search(de) < 0) { console.error(`ERRO: não encontrei em ${rel}: ${de}`); process.exit(1); } t = t.replace(de, para); }
  fs.writeFileSync(arq, t);
};
mudar('build.gradle', [
  [/versionCode\s+\d+/, 'versionCode ' + n],
  [/versionName\s+"[^"]*"/, `versionName "${versao}"`],
  [/\n(\s*)buildTypes\s*\{\s*release\s*\{/, `
    signingConfigs {
        don {
            storeFile file(System.getenv('CHAVE_ARQUIVO') ?: 'sem-chave')
            storeType 'PKCS12'
            storePassword System.getenv('CHAVE_SENHA')
            keyAlias 'don'
            keyPassword System.getenv('CHAVE_SENHA')
        }
    }
    buildTypes {
        release {
            signingConfig signingConfigs.don`]
]);
// "required=false" mantém o aplicativo instalável em aparelhos sem microfone
mudar('src/main/AndroidManifest.xml', [['</manifest>', `    <uses-permission android:name="android.permission.RECORD_AUDIO" />
    <uses-permission android:name="android.permission.MODIFY_AUDIO_SETTINGS" />
    <uses-feature android:name="android.hardware.microphone" android:required="false" />
</manifest>`]]);
console.log(`Android pronto: versão ${versao} (montagem ${n})`);
