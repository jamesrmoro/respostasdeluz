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

## Pastas

| Pasta | O que tem |
| --- | --- |
| `conteudo/` | Francês, traduções e revisão. Não vai para a hospedagem. Veja `conteudo/LEIA-ME.md`. |
| `public/` | Ícones, manifest e as perguntas aprovadas. |
| `scripts/` | Regras do conteúdo, folha de revisão, aprovação e geração de `public/data/perguntas.json`. |
| `src/telas/` | As telas. |
| `src/dados/` | Pergunta do dia, favoritas e tamanho da letra. |
| `src/estilo/` | Cores, tipografia, ícones e ilustrações. |
| `testes/` | Testes automáticos. |

## Valores provisórios

| Decisão | Valor de agora | Onde trocar |
| --- | --- | --- |
| Projeto no Firebase | `respostas-de-luz` | `.firebaserc` |
| Package ID | `br.com.sprintcodes.respostasdeluz` | `public/manifest.webmanifest` |
| Edição em francês | 2ª edição, Paris, Didier, 1860 | `conteudo/` |
| Quem revisa o conteúdo | Ninguém ainda | `revisadoPor`, em cada pergunta |
| Primeira pergunta | Cada pessoa começa da 1 | `src/dados/progresso.ts` |
