// A imagem vertical de compartilhar: a tela Hoje em formato de cartão, com a pergunta, a
// resposta do livro e o nome do app. É desenhada no próprio aparelho.

import type { Pergunta } from './dados/perguntas';
import { icone } from './estilo/icones';
import { ilustracao } from './estilo/ilustracoes';
import { encurtar, equilibrar, quebrar } from './linhas';

const L = 1080;
const A = 1920;
const MARGEM = 84;
const RODAPE = 190;
const LARGURA_DO_TEXTO = L - 2 * MARGEM;
/** O desenho do app tem 400 de largura. */
const ESCALA = L / 400;
/** A curva das páginas, a mesma de bordaDoLivro, e o quanto ela desce no meio. */
const BORDA = 'M-20 14C0 11 0 11.6 0 11.6 72-6.4 150-.4 200 41.6 250-.4 328-6.4 400 11.6L420 14V800H-20Z';
const ALTURA_BORDA = 44 * ESCALA;
const TOPO_DO_TITULO = 196;
const CENA_MINIMA = 240;

const TITULOS = [150, 128, 112, 100, 90, 80, 72, 64, 58, 52];
const RESPOSTAS = [66, 62, 58, 54, 50, 46, 43, 40];
/** A partir deste tamanho a resposta é lida com folga no celular, e o título para de encolher. */
const CONFORTAVEL = 50;

const VIOLETA = '#2A2468';
const LUZ = '#FFC533';
const BRANCO = '#FFFFFF';
const PAPEL = '#FFFBF2';
const TINTA_SUAVE = '#5B5596';

type Pincel = CanvasRenderingContext2D;

interface Texto {
  linhas: string[];
  tamanho: number;
  altura: number;
}

const fonte = (peso: number, tamanho: number) => `${peso} ${tamanho}px 'Baloo 2', sans-serif`;

export async function criarImagem(p: Pergunta): Promise<Blob> {
  await Promise.all([500, 700, 800].map((peso) => document.fonts.load(fonte(peso, 60))));

  const tela = document.createElement('canvas');
  tela.width = L;
  tela.height = A;
  const c = tela.getContext('2d')!;
  c.fillStyle = VIOLETA;
  c.fillRect(0, 0, L, A);

  // Céu: número e pergunta
  c.textAlign = 'center';
  c.fillStyle = LUZ;
  c.font = fonte(700, 48);
  c.fillText(`Pergunta ${p.id}${p.rascunho ? ' (rascunho)' : ''}`, L / 2, 166);

  const { titulo, resposta } = arranjar(c, p);
  c.fillStyle = BRANCO;
  c.font = fonte(800, titulo.tamanho);
  escrever(c, titulo, L / 2, TOPO_DO_TITULO);

  // A cena fica com o espaço entre o título e a página.
  const fimDoTitulo = TOPO_DO_TITULO + titulo.altura;
  const pagina = alturaDaPagina(resposta);
  const cena = Math.min(A - RODAPE - fimDoTitulo - pagina, 190 * ESCALA + 70);
  const topoDaPagina = fimDoTitulo + cena;

  await pintarCena(c, p.ilustracao, fimDoTitulo, cena + ALTURA_BORDA);
  c.save();
  c.translate(0, topoDaPagina);
  c.scale(ESCALA, ESCALA);
  const curva = new Path2D(BORDA);
  c.strokeStyle = VIOLETA;
  c.lineWidth = 15;
  c.stroke(curva);
  c.fillStyle = PAPEL;
  c.fill(curva);
  c.restore();

  // Resposta curta fica no meio da página, sem um vazio embaixo.
  const sobra = A - RODAPE - topoDaPagina - pagina;
  const y = topoDaPagina + ALTURA_BORDA + 20 + sobra * 0.4;
  await pintar(c, icone('livro'), MARGEM, y, 60, 60, VIOLETA);
  c.textAlign = 'left';
  c.fillStyle = VIOLETA;
  c.font = fonte(800, 46);
  c.fillText('Resposta do livro', MARGEM + 78, y + 46);
  c.font = fonte(500, resposta.tamanho);
  escrever(c, resposta, MARGEM, y + 76);
  c.fillStyle = TINTA_SUAVE;
  c.font = fonte(600, 38);
  c.fillText('O Livro dos Espíritos, Allan Kardec', MARGEM, y + 76 + resposta.altura + 62);

  await pintarRodape(c);
  return new Promise((pronto, falhou) =>
    tela.toBlob((imagem) => (imagem ? pronto(imagem) : falhou(new Error('A imagem não foi criada'))), 'image/png'),
  );
}

/** Da curva das páginas até o rodapé: rótulo, resposta e fonte. */
const alturaDaPagina = (resposta: Texto) => ALTURA_BORDA + 96 + resposta.altura + 116;

/**
 * Título e resposta dividem a mesma altura. O título começa grande e encolhe até a resposta
 * caber em um tamanho confortável. Só uma resposta muito longa é encurtada.
 */
function arranjar(c: Pincel, p: Pergunta): { titulo: Texto; resposta: Texto } {
  const cabe = (titulo: Texto, resposta: Texto) =>
    TOPO_DO_TITULO + titulo.altura + CENA_MINIMA + alturaDaPagina(resposta) <= A - RODAPE;

  let titulo = compor(c, p.pergunta, 800, TITULOS.at(-1)!, 1.1);
  let melhor: { titulo: Texto; resposta: Texto } | undefined;
  for (const tamanho of TITULOS) {
    const tentativa = compor(c, p.pergunta, 800, tamanho, 1.1);
    const larga = tentativa.linhas.some((l) => c.measureText(l).width > LARGURA_DO_TEXTO);
    if (larga || tentativa.altura > 500) continue;

    titulo = tentativa;
    const resposta = RESPOSTAS.map((t) => compor(c, p.resposta, 500, t, 1.42)).find((r) => cabe(titulo, r));
    if (resposta && resposta.tamanho > (melhor?.resposta.tamanho ?? 0)) melhor = { titulo, resposta };
    // Um título de uma linha não encolhe mais: perderia presença e quase não abriria espaço.
    if (titulo.linhas.length === 1 || (melhor && melhor.resposta.tamanho >= CONFORTAVEL)) break;
  }
  if (melhor) return melhor;

  const menor = (texto: string) => compor(c, texto, 500, RESPOSTAS.at(-1)!, 1.42);
  return { titulo, resposta: menor(encurtar(p.resposta, (texto) => cabe(titulo, menor(texto)))) };
}

/** Quebra o texto em linhas. Textos de até quatro linhas ficam com linhas parecidas. */
function compor(c: Pincel, texto: string, peso: number, tamanho: number, entrelinha: number): Texto {
  c.font = fonte(peso, tamanho);
  const medir = (t: string) => c.measureText(t).width;
  let linhas = quebrar(texto, LARGURA_DO_TEXTO, medir);
  if (peso === 800 || linhas.length <= 4) linhas = equilibrar(texto, LARGURA_DO_TEXTO, medir);
  return { linhas, tamanho, altura: linhas.length * tamanho * entrelinha };
}

function escrever(c: Pincel, { linhas, altura }: Texto, x: number, topo: number): void {
  const passo = altura / linhas.length;
  linhas.forEach((linha, i) => c.fillText(linha, x, topo + passo * (i + 0.74)));
}

/** Mostra a cena apoiada na página, incluindo o que passa das bordas do desenho. */
async function pintarCena(c: Pincel, nome: string, topo: number, altura: number): Promise<void> {
  const desenho = ilustracao(nome);
  const util = altura - ALTURA_BORDA * 0.14;
  const escala = Math.min(ESCALA, util / 190);
  desenho.setAttribute('viewBox', `${200 - L / 2 / escala} ${190 - util / escala} ${L / escala} ${util / escala}`);
  await pintar(c, desenho, 0, topo, L, util);
}

/** O símbolo e o nome, em duas cores como no logo. */
async function pintarRodape(c: Pincel): Promise<void> {
  c.fillStyle = VIOLETA;
  c.fillRect(0, A - RODAPE, L, RODAPE);
  c.font = fonte(800, 68);
  const partes = ['Respostas ', 'de Luz'] as const;
  const larguras = partes.map((t) => c.measureText(t).width);
  const lado = 176;
  const x = (L - lado - larguras[0]! - larguras[1]!) / 2 - 10;
  const simbolo = new Image();
  simbolo.src = '/icons/icone.svg';
  await simbolo.decode();
  c.drawImage(simbolo, x, A - RODAPE + (RODAPE - lado) / 2, lado, lado);
  c.fillStyle = BRANCO;
  c.fillText(partes[0], x + lado + 4, A - RODAPE / 2 + 22);
  c.fillStyle = LUZ;
  c.fillText(partes[1], x + lado + 4 + larguras[0]!, A - RODAPE / 2 + 22);
}

/** Pinta um SVG do próprio app no canvas. */
async function pintar(c: Pincel, desenho: Element, x: number, y: number, largura: number, altura: number, cor = ''): Promise<void> {
  desenho.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  desenho.setAttribute('width', String(largura));
  desenho.setAttribute('height', String(altura));
  if (cor) desenho.setAttribute('color', cor);
  const imagem = new Image();
  imagem.src = `data:image/svg+xml,${encodeURIComponent(desenho.outerHTML)}`;
  await imagem.decode();
  c.drawImage(imagem, x, y, largura, altura);
}
