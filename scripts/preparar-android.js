// Ajusta o projeto Android recém-criado pelo Capacitor: versão, permissões e chave de assinatura.
// Uso (feito pelo GitHub Actions): node scripts/preparar-android.js <versionCode>
const fs = require('fs');
const path = require('path');
const raiz = path.resolve(__dirname, '..');
const { version } = require(path.join(raiz, 'package.json'));
const codigo = parseInt(process.argv[2] || '1', 10);

function editar(rel, troca) {
  const arq = path.join(raiz, 'android', rel), antes = fs.readFileSync(arq, 'utf8'), depois = troca(antes);
  if (antes === depois) throw new Error('Nada foi alterado em ' + rel + ' (o modelo do Capacitor mudou?)');
  fs.writeFileSync(arq, depois);
}

// Microfone para o afinador; "required=false" mantém o app instalável em aparelhos sem ele.
editar('app/src/main/AndroidManifest.xml', x => x.includes('RECORD_AUDIO') ? x + '\n' : x.replace('</manifest>', `    <uses-permission android:name="android.permission.RECORD_AUDIO" />
    <uses-permission android:name="android.permission.MODIFY_AUDIO_SETTINGS" />
    <uses-feature android:name="android.hardware.microphone" android:required="false" />
</manifest>`));

editar('app/build.gradle', x => {
  let y = x.replace(/versionCode \d+/, 'versionCode ' + codigo).replace(/versionName "[^"]*"/, `versionName "${version}"`);
  // Chave de teste fixa: sem ela cada compilação teria outra assinatura e o Android recusaria atualizar o app.
  if (fs.existsSync(path.join(raiz, 'chave-teste.jks'))) {
    y = y.replace(/buildTypes \{/, `signingConfigs {
        debug {
            storeFile file("../../chave-teste.jks")
            storePassword "android"
            keyAlias "androiddebugkey"
            keyPassword "android"
        }
    }
    buildTypes {`);
  }
  return y;
});
console.log(`Android preparado: versão ${version} (${codigo})`);
