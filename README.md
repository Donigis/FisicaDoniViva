# Física Don Viva™

Laboratório de física em português para Android, iPhone e computador: 90 simulações interativas, 127 perguntas
do dia a dia com a conta feita, 35 experimentos caseiros, 20 truques com o segredo explicado, o Parque da Física,
a conta de luz da casa, mitos, trilhas, resolvedor de fórmulas e medições com os sensores do celular.

Funciona sem internet. O microfone só é pedido na tela *Sensores → Som* e o áudio não sai do aparelho.

## Como os aplicativos são gerados

O GitHub Actions (`.github/workflows/gerar-aplicativos.yml`) testa os cálculos e monta o APK do Android e o IPA
(sem assinatura) do iPhone. Os arquivos aparecem em *Artifacts*, no fim da página da execução.
O APK precisa de dois segredos no repositório: `CHAVE_BASE64` e `CHAVE_SENHA`. A chave fica só na pasta `chave/`
do computador do dono e nunca vai para o GitHub.

## Mudar o programa

O programa fica na pasta de cima (`index.html`, `css/`, `js/`, `lib/`, `icones/`). Depois de alterar:

```
cd celular
npm run sync-web
npm test
```

`sync-web` copia tudo para `www/` e gera `FisicaDonViva.html` (versão em um arquivo só).
A versão precisa ser igual em `js/marca.js`, `celular/package.json` e `computador/package.json`.

| Arquivo | Para que serve |
|---|---|
| `www/js/marca.js` | nome, versão e aviso da marca |
| `www/js/abertura.js` | abertura animada |
| `www/js/mod-*.js`, `legacy*.js` | as simulações (`compute` calcula, `draw` desenha) |
| `www/js/curiosidades.js`, `extras-don.js` | perguntas, experimentos, truques, mitos e trilhas |
| `www/js/views-don.js` | Truques, Parque da Física e Conta da casa |
| `www/js/app.js` | navegação, gráficos, desafios e ferramentas |
| `scripts/testar.js` | testes: cálculo, desenho, valores de referência e links |
| `scripts/ajustar-android.js`, `ajustar-iphone.js` | versão, permissões, ícone e assinatura |

© 2026 Don. Todos os direitos reservados.
