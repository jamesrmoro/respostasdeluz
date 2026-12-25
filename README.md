# Respostas de Luz

Uma pergunta de O Livro dos Espíritos por dia, com a resposta do livro e uma reflexão curta.
App web da Sprint Codes, feito com Vite e TypeScript, sem framework.

## Rodar

Precisa do Node 22.12 ou mais novo.

```bash
npm install
```

```bash
npm run dev
```

Aqui os rascunhos também aparecem, com a etiqueta "Rascunho". No app publicado eles não entram.

**No celular:** no lugar do comando acima, rode `npm run dev -- --host` e abra o endereço "Network" em um aparelho na mesma rede Wi-Fi.
Por esse endereço o botão Compartilhar não funciona, porque o navegador só libera esse recurso em https.

**Outros dias:** acrescente a data ao endereço, como em `http://localhost:5173/?dia=2027-01-15`.
Cada data mais adiante libera a próxima pergunta. Para recomeçar, limpe os dados do site no navegador.

## Testar

```bash
npm test
```

## Publicar

Antes, aprove ao menos uma pergunta. O passo a passo está em `conteudo/LEIA-ME.md`.

1. Crie o projeto no Firebase e ponha o nome dele em `.firebaserc`.
2. Só na primeira vez, entre na conta com `npx firebase-tools login`.
3. Publique:

```bash
npm run deploy
```

O comando confere o conteúdo, roda os testes, gera a pasta `dist/` e envia. Se nenhuma pergunta estiver aprovada, ele para antes de publicar.

Quem já tem o app recebe a versão nova na abertura seguinte.

Para a Google Play, siga `loja/LEIA-ME.md`.

## Vitrine "Outros apps"

A lista fica em `public/vitrine/apps.json`. Para acrescentar um app:

1. Ponha o ícone em `public/vitrine/icones/`, de preferência em WebP com 192 x 192.
2. Acrescente o app em `apps`, com o endereço do Firebase no lugar de `ENDERECO`:

```json
{
  "pacote": "br.com.exemplo.app",
  "nome": "Nome do app",
  "icone": "https://ENDERECO/vitrine/icones/nome-do-app.webp",
  "link": "https://play.google.com/store/apps/details?id=br.com.exemplo.app",
  "ordem": 1,
  "ativo": true
}
```

3. Publique com `npm run deploy`. A lista muda em cerca de 5 minutos, sem versão nova na loja.

Só entram links `https://`. Os outros apps da Sprint Codes podem ler o mesmo arquivo, e cada um esconde a si mesmo pelo `pacote`.

## Pastas

| Pasta | O que tem |
| --- | --- |
| `conteudo/` | Francês, traduções e revisão. Não vai para a hospedagem. Veja `conteudo/LEIA-ME.md`. |
| `loja/` | Imagens, textos e passo a passo da Google Play. Não vai para a hospedagem. |
| `privacidade/` | Página da política de privacidade. |
| `public/` | Ícones, manifest, a vitrine e as perguntas aprovadas. |
| `scripts/` | Regras do conteúdo, folha de revisão, aprovação e geração de `public/data/perguntas.json`. |
| `src/telas/` | As telas. |
| `src/dados/` | Pergunta do dia, favoritas e tamanho da letra. |
| `src/estilo/` | Cores, tipografia, ícones e ilustrações. |
| `testes/` | Testes automáticos. |

## Valores provisórios

| Decisão | Valor de agora | Onde trocar |
| --- | --- | --- |
| Projeto no Firebase | `respostas-de-luz` | `.firebaserc` |
| Package ID | `br.com.sprintcodes.respostasdeluz` | `src/config.ts` e `public/manifest.webmanifest` |
| Edição em francês | 2ª edição, Paris, Didier, 1860 | `conteudo/` |
| Quem revisa o conteúdo | Outra pessoa, ainda sem nome | `npm run aprovar` |
| Contato | `contato@sprintcodes.com.br`, sem WhatsApp | `public/vitrine/apps.json`, `src/config.ts` e `privacidade/index.html` |
| Endereço do `apps.json` | Junto deste app, em `/vitrine/apps.json` | `src/config.ts` |
| Apps da vitrine | Nenhum ainda | `public/vitrine/apps.json` |
| Política de privacidade | Rascunho, à espera da sua revisão | `privacidade/index.html` |
| Primeira pergunta | Cada pessoa começa da 1 | `src/dados/progresso.ts` |
