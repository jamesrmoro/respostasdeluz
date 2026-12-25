# Conteúdo

Cada pergunta é um arquivo em `perguntas/`, com o número do livro no nome: a 23 é `0023.json`.
Só as aprovadas saem daqui para o app.

Hoje são 60 perguntas, da 1 à 64, todas em rascunho.

## Como aprovar

1. Gere a folha de revisão:

```bash
npm run folha
```

2. Envie `conteudo/folha-de-revisao.html` para quem vai revisar. A folha abre no celular ou no computador, mostra o francês ao lado da tradução e, no fim, monta um recado com o resultado.
3. Registre as aprovadas com o nome de quem revisou:

```bash
npm run aprovar -- "Nome de quem revisou" 1 2 4-9
```

Aprovar quer dizer que uma pessoa leu a tradução ao lado do francês, leu a reflexão e concorda com as duas.
Para voltar atrás, use `npm run aprovar -- --desfazer 4`.

A revisão pode ser feita em partes. Depois de registrar as aprovadas, gere a folha de novo: ficam só as que faltam.

## Como preparar uma pergunta

1. Copie um arquivo de `perguntas/` e troque os textos. `id` é o número no livro e `ordem` é a posição na sequência do app.
2. Em `original`, escreva o francês do livro de 1860, com o número da página e o link da imagem. Depois de comparar com a página, marque `conferido` como `true`. Sem isso, a pergunta não pode ser aprovada.
3. Traduza direto do francês, sem copiar tradução pronta e sem acrescentar ideias.
4. Escreva a reflexão: de 2 a 4 frases, até 300 caracteres, imagem concreta e um convite no fim.
5. Se houver algo delicado, avise quem revisa no campo `nota`. Ele aparece na folha e não vai para o app.

Para conferir tudo:

```bash
npm run conteudo
```

O comando recusa pergunta aprovada sem revisor ou sem o francês conferido, reflexão fora do tamanho, travessão, emoji e número repetido.

Ilustrações prontas: `amanhecer-01`, `arvore-01`, `broto-01`, `casa-01`, `chuva-01`, `farol-01`, `flor-01`, `horizonte-01`, `montanha-01`, `mundos-01`, `passaros-01`, `pipa-01`, `rio-01`, `trilha-01` e `vento-01`. As novas entram em `src/estilo/ilustracoes.ts`.

## Escolhas de tradução

- As respostas falam com um grupo, então "vous" virou "vocês". Quando o livro usa "tu", ficou "você".
- "Deus" e "Espíritos", quando são seres, têm maiúscula. "Ele", para Deus, segue minúsculo, como no original.
- Termos da doutrina ficaram como estão, como "fluido universal" e "princípio vital".

## Fonte

*Le Livre des Esprits*, 2ª edição, Paris, Didier, 1860. O livro inteiro está digitalizado na
[Bíblia do Caminho](https://bibliadocaminho.com/ocaminho/TKF/Lde/LdeIndex.html), nos links "Pdf-1860", e a
[folha de rosto](https://bibliadocaminho.com/TK_PDFs/Lde1860/LdeIndex.pdf) confirma a edição.

O francês das 60 foi comparado com a imagem das páginas em 25/12/2026, por IA. A página e o link de cada pergunta estão em `original`.

- A grafia é a do livro, como "complétement", "privilége" e "au delà".
- Três erros de impressão foram corrigidos: "pas" repetido na 14, "parce vous" na 25 e "l'ont peut" na 27.
- A transcrição do [Wikisource](https://fr.wikisource.org/wiki/Le_Livre_des_Esprits), da mesma edição, tem pequenas diferenças em relação a estas páginas. Na 58, uma delas muda o sentido.

## Fora da lista, por enquanto

| Pergunta | Motivo |
| --- | --- |
| 16 | Muito longa, e chama de absurda a crença de outras pessoas. |
| 52 e 53 | Falam de raças com as ideias de 1860. |
| 59 | É um texto de Kardec, não uma pergunta. |

## Em aberto

- Depois de algumas respostas, como a da 4, o livro traz um comentário de Kardec. Por enquanto ele não entra no app.
- Morte, suicídio e sofrimento só entram com revisão humana. Em suicídio, a tela também precisa mostrar onde buscar ajuda, e essa parte ainda não existe no app.
