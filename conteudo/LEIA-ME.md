# Conteúdo

Cada pergunta é um arquivo em `perguntas/`, com o número do livro no nome: a 23 é `0023.json`.
Só as aprovadas saem daqui para o app.

## Como preparar uma pergunta

1. Copie um arquivo de `perguntas/` e troque os textos. `id` é o número no livro e `ordem` é a posição na sequência do app.
2. Em `original`, escreva o francês da edição antiga. Depois de comparar com a página digitalizada, mude `conferido` para `true`.
3. Traduza direto do francês, sem copiar tradução pronta e sem acrescentar ideias.
4. Escreva a reflexão: de 2 a 4 frases, até 300 caracteres, imagem concreta e um convite no fim.
5. Quem revisa põe o próprio nome em `revisadoPor` e muda `situacao` de `rascunho` para `aprovado`.

Para conferir tudo:

```bash
npm run conteudo
```

O comando recusa pergunta aprovada sem revisor ou sem o francês conferido, reflexão fora do tamanho, travessão, emoji e número repetido.

Ilustrações prontas: `amanhecer-01`, `horizonte-01`, `trilha-01`, `broto-01` e `vento-01`. As novas entram em `src/estilo/ilustracoes.ts`.

## Fonte

Provisória: *Le Livre des Esprits*, 2ª edição, Paris, Didier, 1860, com as páginas digitalizadas no
[Wikisource em francês](https://fr.wikisource.org/wiki/Le_Livre_des_Esprits/Livre_premier/Chapitre_I).

Situação do francês nas 5 perguntas de teste, em 25/12/2026. Nenhuma foi comparada com a imagem da página.

| Pergunta | O que foi confirmado |
| --- | --- |
| 1 e 2 | Iguais à transcrição do Wikisource. |
| 23 e subitem a | Respostas iguais às do [ipeak.net](https://www.ipeak.net/site/etude/6596/2/esprit-et-matiere). |
| 4 e 5 | Só o sentido. A redação em francês ainda precisa ser conferida palavra por palavra. |

## Em aberto

- Depois de algumas respostas, como a da 4, o livro traz um comentário de Kardec. Por enquanto ele não entra no app.
- Morte, suicídio e sofrimento só entram com revisão humana. Em suicídio, a tela também precisa mostrar onde buscar ajuda, e essa parte ainda não existe no app.
