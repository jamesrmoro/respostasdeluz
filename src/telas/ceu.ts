import { TAMANHOS, lerLetra, proximaLetra } from '../dados/letra';
import { el } from '../dom';
import { icone } from '../estilo/icones';
import { bordaDoLivro, ilustracao } from '../estilo/ilustracoes';
import { NOMES } from '../menu';
import { passoAtual } from '../rotas';

interface Ceu {
  /** Lado esquerdo do topo: a data de hoje ou o caminho de volta. As abas não têm. */
  inicio?: Node;
  /** Linha acima do título, como "Pergunta 1". */
  acima?: Node;
  titulo: string;
  cena: string;
}

/** A parte de cima de todas as telas: o céu, o título e o sol saindo do livro. */
export function ceu({ inicio, acima, titulo, cena }: Ceu): HTMLElement {
  const tamanho = titulo.length <= 24 ? 'curto' : titulo.length <= 60 ? 'medio' : 'longo';
  return el(
    'header',
    { class: 'ceu' },
    el(
      'div',
      { class: 'topo' },
      inicio ?? el('span'),
      botaoLetra(),
      el('a', { class: 'topo-botao', href: '#/sobre', 'aria-label': 'Sobre' }, icone('sobre')),
    ),
    acima,
    el('h1', { class: tamanho, tabindex: '-1' }, titulo),
    el('div', { class: 'cena', 'aria-hidden': 'true' }, ilustracao(cena), bordaDoLivro()),
  );
}

/** Volta para a tela que abriu esta. Quem chegou direto por um endereço vai para Hoje. */
export function voltar(): HTMLElement {
  const { origem = 'hoje' } = passoAtual();
  const nome = origem === 'pergunta' || origem === 'sobre' ? 'Voltar' : NOMES[origem];
  return el('a', { class: 'topo-inicio', href: '#/hoje', 'data-voltar': '' }, icone('esquerda'), nome);
}

/** Cada toque aumenta a letra da leitura. Depois da maior, volta ao tamanho normal. */
function botaoLetra(): HTMLElement {
  const niveis = el('span', { class: 'letra-niveis', 'aria-hidden': 'true' });
  const botao = el(
    'button',
    { class: 'topo-botao', type: 'button', click: () => mostrar(proximaLetra()) },
    el('span', { class: 'letra-aa', 'aria-hidden': 'true' }, 'Aa'),
    niveis,
  );
  const mostrar = (nivel: number) => {
    botao.setAttribute('aria-label', `Tamanho da letra: ${TAMANHOS[nivel]!.nome}`);
    niveis.replaceChildren(...TAMANHOS.map((_, i) => el('i', { class: i <= nivel ? 'cheio' : '' })));
  };
  mostrar(lerLetra());
  return botao;
}
