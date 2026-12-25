import { compartilhar } from '../compartilhar';
import { alternarFavorita, ehFavorita } from '../dados/favoritas';
import type { Pergunta, Subitem } from '../dados/perguntas';
import { el } from '../dom';
import { icone } from '../estilo/icones';
import { ceu } from './ceu';

interface Leitura {
  pergunta: Pergunta;
  inicio: Node;
  /** Endereço da pergunta anterior e da seguinte, quando existem. */
  anterior?: string;
  proxima?: string;
  /** Frase curta que encerra a leitura. */
  despedida?: string;
}

/** A leitura de uma pergunta: a mesma em Hoje e nas anteriores. */
export function telaLeitura({ pergunta: p, inicio, anterior, proxima, despedida }: Leitura): Node[] {
  return [
    ceu({
      inicio,
      acima: el(
        'p',
        { class: 'numero' },
        `Pergunta ${p.id}`,
        p.rascunho && el('span', { class: 'etiqueta' }, 'Rascunho'),
      ),
      titulo: p.pergunta,
      cena: p.ilustracao,
    }),
    el(
      'div',
      { class: 'pagina' },
      respostaDoLivro(p),
      reflexaoDoApp(p),
      el('div', { class: 'acoes' }, botaoFavoritar(p), botaoCompartilhar(p)),
      (anterior || proxima) &&
        el(
          'div',
          { class: 'passos' },
          anterior && el('a', { class: 'link', href: anterior }, icone('esquerda'), 'Anterior'),
          proxima && el('a', { class: 'link proxima', href: proxima }, 'Próxima', icone('direita')),
        ),
      el(
        'div',
        { class: 'fim' },
        despedida && el('p', {}, despedida),
        el('a', { class: 'link', href: '#/outros-apps' }, icone('apps'), 'Outros apps da Sprint Codes'),
      ),
    ),
  ];
}

function respostaDoLivro(p: Pergunta): HTMLElement {
  return el(
    'section',
    { class: 'livro' },
    el('h2', { class: 'rotulo' }, icone('livro'), 'Resposta do livro'),
    el('p', { class: 'resposta' }, p.resposta),
    ...p.subitens.map(subitem),
    el('p', { class: 'fonte' }, 'O Livro dos Espíritos, Allan Kardec'),
  );
}

function subitem(s: Subitem): HTMLElement {
  return el(
    'details',
    { class: 'subitem' },
    el('summary', {}, `${s.letra}) ${s.pergunta}`, icone('abaixo')),
    el('p', {}, s.resposta),
  );
}

function reflexaoDoApp(p: Pergunta): HTMLElement {
  return el(
    'section',
    { class: 'reflexao' },
    el('h2', { class: 'rotulo' }, icone('reflexo'), 'Reflexão do app'),
    el('p', {}, p.reflexao),
  );
}

function botaoFavoritar(p: Pergunta): HTMLElement {
  const botao = el('button', { class: 'botao', type: 'button', click: () => mostrar(alternarFavorita(p.id)) });
  const mostrar = (guardada: boolean) => {
    botao.setAttribute('aria-pressed', String(guardada));
    botao.replaceChildren(icone(guardada ? 'coracaoCheio' : 'coracao'), guardada ? 'Favorita' : 'Favoritar');
  };
  mostrar(ehFavorita(p.id));
  return botao;
}

function botaoCompartilhar(p: Pergunta): HTMLElement {
  return el(
    'button',
    { class: 'botao', type: 'button', click: () => void compartilhar(p) },
    icone('compartilhar'),
    'Compartilhar',
  );
}
