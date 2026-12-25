import { porParte, type Capitulo, type Parte } from '../dados/livro';
import type { Pergunta } from '../dados/perguntas';
import type { Situacao } from '../dados/progresso';
import { el } from '../dom';
import { icone } from '../estilo/icones';
import { ceu } from './ceu';

// Capítulos que a pessoa abriu ou fechou, até sair do app.
const abertos = new Map<string, boolean>();

/** O caminho pelas quatro partes do livro, com uma pedra para cada pergunta recebida. */
export function telaCaminho({ deHoje, recebidas }: Situacao): Node[] {
  const total = recebidas.length;
  const ultima = recebidas.at(-1);
  return [
    ceu({
      acima: el('p', { class: 'numero' }, total === 1 ? '1 pergunta recebida' : `${total} perguntas recebidas`),
      titulo: 'Caminho',
      cena: 'trilha-01',
    }),
    el(
      'div',
      { class: 'pagina' },
      el('ol', { class: 'trilha' }, ...porParte(recebidas).map((p) => parte(p, ultima, deHoje))),
    ),
  ];
}

function parte({ numero, nome, capitulos }: Parte, ultima?: Pergunta, deHoje?: Pergunta | null): HTMLElement {
  const chegou = capitulos.length > 0;
  return el(
    'li',
    { class: chegou ? 'parte' : 'parte futura' },
    el('span', { class: 'marco', 'aria-hidden': 'true' }, String(numero)),
    el('h2', {}, el('small', {}, `Parte ${numero}`), nome),
    ...capitulos.map((c) => capitulo(`${numero}.${c.numero}`, c, ultima, deHoje)),
    !chegou && el('p', { class: 'por-vir' }, 'Ainda por vir'),
  );
}

function capitulo(chave: string, { nome, perguntas }: Capitulo, ultima?: Pergunta, deHoje?: Pergunta | null): HTMLElement {
  const aberto = abertos.get(chave) ?? perguntas.includes(ultima!);
  const caixa = el(
    'details',
    { class: 'capitulo', open: aberto ? '' : undefined, toggle: () => abertos.set(chave, caixa.open) },
    el(
      'summary',
      {},
      el('span', {}, nome, el('small', {}, perguntas.length === 1 ? '1 pergunta' : `${perguntas.length} perguntas`)),
      icone('abaixo'),
    ),
    el('ol', {}, ...perguntas.map((p) => pedra(p, p === deHoje))),
  );
  return caixa;
}

function pedra(p: Pergunta, ehDeHoje: boolean): HTMLElement {
  return el(
    'li',
    { class: ehDeHoje ? 'pedra de-hoje' : 'pedra' },
    el(
      'a',
      { href: ehDeHoje ? '#/hoje' : `#/pergunta/${p.id}` },
      el('span', { class: 'pedra-numero' }, String(p.id)),
      el('span', {}, ehDeHoje && el('small', {}, 'Hoje'), p.pergunta),
    ),
  );
}
