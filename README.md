# Física Viva — app para celular (Android)

Esta pasta é o app de celular do Física Viva. Ela já contém uma cópia do site em `www/`
e é compilada automaticamente pelo **GitHub Actions**, sem precisar de Android Studio no seu computador.

## Como compilar no GitHub

1. Crie um repositório novo no GitHub (pode ser privado), por exemplo `fisica-viva-celular`.
2. Envie **o conteúdo desta pasta `celular/`** como raiz do repositório
   (a pasta `.github` precisa ficar na raiz do repositório para o GitHub encontrar o workflow).
   - Pelo site: em *Add file → Upload files*, arraste tudo o que está dentro de `celular/`
     (ative a exibição de arquivos ocultos no Windows para ver a pasta `.github`).
   - Ou pelo Git:
     ```
     cd celular
     git init -b main
     git add .
     git commit -m "App Física Viva para celular"
     git remote add origin https://github.com/SEU-USUARIO/fisica-viva-celular.git
     git push -u origin main
     ```
3. Abra a aba **Actions** do repositório. A compilação “Compilar app Android” começa sozinha (≈ 5 minutos).
4. Quando terminar, clique na execução e baixe **FisicaViva-android** em *Artifacts*.
   Dentro do zip está `FisicaViva-debug.apk`.
5. Copie o APK para o celular e instale (o Android pedirá para permitir “instalar apps desconhecidos”).

Para rodar de novo sem mudar nada: *Actions → Compilar app Android → Run workflow*.

### Publicar uma versão em Releases

Crie uma tag que comece com `v` (ex.: `v1.0.0`). O workflow anexa os arquivos à página *Releases*.
Antes, aumente `"version"` no `package.json`; ela vira o *versionName* do app.

## Atualizar o app quando o site mudar

O site original fica na pasta-mãe (`FisicaViva/index.html`, `css/`, `js/`). Depois de alterá-lo:

```
cd celular
npm run sync-web
```

Isso copia o site para `celular/www/`. Envie as mudanças ao GitHub e um novo APK é gerado.

## Versão assinada para a Play Store (opcional)

O APK de teste (debug) serve para instalar à mão. Para a Play Store é preciso um arquivo assinado (`.aab`).
Crie uma chave uma única vez (precisa do Java instalado) e **guarde-a bem: sem ela você não consegue atualizar o app na loja**:

```
keytool -genkey -v -keystore fisicaviva.keystore -alias fisicaviva -keyalg RSA -keysize 2048 -validity 10000
```

No GitHub, em *Settings → Secrets and variables → Actions*, cadastre:

| Segredo | Valor |
|---|---|
| `ANDROID_KEYSTORE_BASE64` | conteúdo do keystore em base64 (PowerShell: `[Convert]::ToBase64String([IO.File]::ReadAllBytes("fisicaviva.keystore"))`) |
| `ANDROID_KEYSTORE_PASSWORD` | senha do keystore |
| `ANDROID_KEY_ALIAS` | `fisicaviva` |
| `ANDROID_KEY_PASSWORD` | senha da chave |

Com os segredos cadastrados, cada compilação gera também `FisicaViva.apk` e `FisicaViva.aab` assinados.
O arquivo `.keystore` nunca deve ir para o repositório (o `.gitignore` já o bloqueia).

## O que tem aqui

| Arquivo | Para que serve |
|---|---|
| `www/` | cópia do site que roda dentro do app |
| `capacitor.config.json` | nome do app (`Física Viva`) e identificador (`br.com.fisicaviva.app`) |
| `assets/` | ícone e tela de abertura; os tamanhos do Android são gerados na compilação |
| `scripts/sync-web.js` | copia o site da pasta-mãe para `www/` |
| `scripts/gerar-icones.ps1` | redesenha os PNGs de `assets/` a partir do logo |
| `.github/workflows/android.yml` | receita de compilação usada pelo GitHub |

A pasta `android/` não fica no repositório: o GitHub a cria a cada compilação com o Capacitor.

Observação: as fontes do site vêm do Google Fonts. Sem internet, o app funciona normalmente, mas com as fontes padrão do celular.
