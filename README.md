# Física Viva

Laboratório de física em português para o celular: 74 simulações interativas, 103 perguntas do dia a dia
com a conta feita, experimentos caseiros, jogo de mito ou verdade, trilhas temáticas, resolvedor de
fórmulas e medições com os sensores do aparelho.

## Baixar e instalar

1. No celular, abra a página **Releases** deste repositório e toque em **FisicaViva.apk**.
2. Abra o arquivo baixado e permita “instalar apps desconhecidos” quando o Android pedir.

Se a versão 1.0 já estiver instalada, desinstale-a antes: a assinatura mudou. Depois disso, cada versão nova
entra por cima da anterior e mantém o progresso.

O app funciona sem internet. O microfone só é pedido na tela *Sensores → Som* e o áudio não sai do aparelho.

## Como o APK é gerado

O GitHub Actions (`.github/workflows/android.yml`) compila a cada envio para `main`:
testa os cálculos, cria o projeto Android com o Capacitor, compila e publica o APK em *Releases*
com a versão escrita em `package.json`. Para compilar de novo sem mudar nada:
*Actions → Compilar app Android → Run workflow*.

## Mudar o app

O site original fica na pasta-mãe (`FisicaViva/index.html`, `css/`, `js/`). Depois de alterá-lo:

```
cd celular
npm run sync-web
npm test
```

`sync-web` copia o site para `www/` e regenera `FisicaViva.html` (versão em arquivo único, para abrir no computador).
Aumente `"version"` no `package.json` e envie ao GitHub.

| Arquivo | Para que serve |
|---|---|
| `www/js/core.js` | constantes, formatação e registro dos módulos |
| `www/js/mod-*.js`, `legacy*.js` | as simulações (`compute` calcula, `draw` desenha) |
| `www/js/curiosidades.js` | curiosidades, experimentos, mitos, trilhas |
| `www/js/views-extra.js` | telas de curiosidades, sensores, mitos e trilhas |
| `www/js/app.js` | navegação, gráficos, desafios e ferramentas |
| `scripts/testar.js` | testes: cálculo, desenho, valores de referência e links |
| `scripts/preparar-android.js` | versão, permissões e assinatura do projeto Android |
| `scripts/sync-web.js` | copia o site da pasta-mãe para `www/` |
| `assets/` | ícone e tela de abertura |

A pasta `android/` não fica no repositório: o GitHub a cria a cada compilação.

## Sobre a assinatura

`chave-teste.jks` é uma chave **de teste** com senha pública (`android`), criada na primeira compilação para que as
atualizações funcionem. Ela serve para instalar à mão, não para a Play Store. Instale apenas APKs baixados daqui.

Para a Play Store, crie uma chave própria e **guarde-a bem**:

```
keytool -genkey -v -keystore fisicaviva.keystore -alias fisicaviva -keyalg RSA -keysize 2048 -validity 10000
```

Em *Settings → Secrets and variables → Actions*, cadastre `ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`,
`ANDROID_KEY_ALIAS` e `ANDROID_KEY_PASSWORD`. Cada compilação passa a gerar também `FisicaViva-loja.apk` e
`FisicaViva-loja.aab`. Esse arquivo `.keystore` nunca deve ir para o repositório (o `.gitignore` já o bloqueia).
