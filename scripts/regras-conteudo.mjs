// Lê as perguntas de conteudo/ e confere as regras do briefing.
// Usado por gerar-conteudo.mjs (publicação) e pelo vite.config.ts (npm run dev).

import { readFile, readdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const PASTA = fileURLToPath(new URL('../conteudo/perguntas', import.meta.url));

const TRAVESSAO_OU_EMOJI = /[\u2013\u2014]|\p{Extended_Pictographic}/u;
const LIMITE_REFLEXAO = 300;

const vazio = (texto) => typeof texto !== 'string' || texto.trim() === '';
const inteiro = (n, min, max = Infinity) => Number.isInteger(n) && n >= min && n <= max;

/** Devolve a lista de problemas de uma pergunta. Lista vazia quer dizer tudo certo. */
export function conferir(p) {
  const problemas = [];
  const exigir = (certo, aviso) => {
    if (!certo) problemas.push(aviso);
  };

  exigir(inteiro(p.id, 1), 'id precisa ser o número da pergunta no livro');
  exigir(inteiro(p.ordem, 1), 'ordem precisa ser um número a partir de 1');
  exigir(inteiro(p.parte, 1, 4), 'parte precisa ser de 1 a 4');
  exigir(inteiro(p.capitulo, 1), 'capitulo precisa ser um número a partir de 1');
  exigir(['rascunho', 'aprovado'].includes(p.situacao), 'situacao precisa ser "rascunho" ou "aprovado"');

  const subitens = Array.isArray(p.subitens) ? p.subitens : [];
  exigir(Array.isArray(p.subitens), 'subitens precisa ser uma lista, mesmo vazia');
  exigir(!vazio(p.ilustracao), 'falta ilustracao');
  exigir((p.original?.subitens?.length ?? 0) === subitens.length, 'o francês e a tradução têm números diferentes de subitens');

  const textos = { pergunta: p.pergunta, resposta: p.resposta, reflexao: p.reflexao };
  subitens.forEach((s, i) => {
    exigir(!vazio(s.letra), `falta a letra do subitem ${i + 1}`);
    textos[`pergunta do subitem ${i + 1}`] = s.pergunta;
    textos[`resposta do subitem ${i + 1}`] = s.resposta;
  });
  for (const [nome, texto] of Object.entries(textos)) {
    exigir(!vazio(texto), `falta ${nome}`);
    exigir(vazio(texto) || !TRAVESSAO_OU_EMOJI.test(texto), `${nome} tem travessão ou emoji`);
  }

  if (!vazio(p.reflexao)) {
    const frases = p.reflexao.split(/[.!?…]+(?:\s|$)/).filter((f) => f.trim() !== '').length;
    exigir(p.reflexao.length <= LIMITE_REFLEXAO, `reflexao passou de ${LIMITE_REFLEXAO} caracteres (${p.reflexao.length})`);
    exigir(frases >= 2 && frases <= 4, `reflexao precisa ter de 2 a 4 frases (tem ${frases})`);
  }

  if (p.original?.conferido) {
    const { pagina, imagem } = p.original;
    exigir(inteiro(pagina, 1) && /^https:\/\//.test(imagem), 'francês conferido sem a página do livro (original.pagina e original.imagem)');
  }

  if (p.situacao === 'aprovado') {
    exigir(!vazio(p.revisadoPor), 'aprovada sem o nome de quem revisou (revisadoPor)');
    exigir(p.original?.conferido === true, 'aprovada sem conferir o francês na edição antiga (original.conferido)');
  }
  return problemas;
}

/** Lê todos os arquivos da pasta, já na ordem do app, com os problemas e o arquivo de cada id. */
export async function lerConteudo(pasta = PASTA) {
  const arquivos = (await readdir(pasta)).filter((nome) => nome.endsWith('.json')).sort();
  const perguntas = [];
  const problemas = [];
  const donos = { id: new Map(), ordem: new Map() };

  for (const arquivo of arquivos) {
    let pergunta;
    try {
      pergunta = JSON.parse(await readFile(path.join(pasta, arquivo), 'utf8'));
    } catch (erro) {
      problemas.push(`${arquivo}: não é um JSON válido (${erro.message})`);
      continue;
    }
    for (const aviso of conferir(pergunta)) problemas.push(`${arquivo}: ${aviso}`);
    for (const campo of ['id', 'ordem']) {
      const outro = donos[campo].get(pergunta[campo]);
      if (outro) problemas.push(`${arquivo}: ${campo} ${pergunta[campo]} já está em ${outro}`);
      else donos[campo].set(pergunta[campo], arquivo);
    }
    perguntas.push(pergunta);
  }

  perguntas.sort((a, b) => a.ordem - b.ordem);
  return { perguntas, problemas, arquivos: donos.id };
}

/**
 * Monta o perguntas.json do app. Rascunho só entra se for pedido, e vai marcado:
 * é o que o npm run dev usa. A publicação nunca pede.
 */
export function paraOApp(perguntas, { comRascunhos = false } = {}) {
  return {
    versao: 1,
    perguntas: perguntas
      .filter((p) => p.situacao === 'aprovado' || comRascunhos)
      .map((p) => ({
        id: p.id,
        ordem: p.ordem,
        parte: p.parte,
        capitulo: p.capitulo,
        pergunta: p.pergunta,
        resposta: p.resposta,
        subitens: p.subitens,
        reflexao: p.reflexao,
        ilustracao: p.ilustracao,
        ...(p.situacao === 'aprovado' ? {} : { rascunho: true }),
      })),
  };
}
