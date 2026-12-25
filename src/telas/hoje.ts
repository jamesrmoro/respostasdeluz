import { hoje, porExtenso } from '../dados/dia';
import type { Situacao } from '../dados/progresso';
import { el } from '../dom';
import { icone } from '../estilo/icones';
import { ceu } from './ceu';
import { telaLeitura } from './leitura';

const endereco = (p?: { id: number }) => (p ? `#/pergunta/${p.id}` : undefined);

export function telaHoje({ deHoje, recebidas, temProxima }: Situacao): Node[] {
  const inicio = el('p', { class: 'topo-inicio' }, porExtenso(hoje()));

  if (deHoje) {
    return telaLeitura({
      pergunta: deHoje,
      inicio,
      anterior: endereco(recebidas.at(-2)),
      despedida: temProxima
        ? 'Amanhã tem uma nova pergunta.'
        : 'Esta é a última por enquanto. Novas perguntas estão a caminho.',
    });
  }

  if (recebidas.length === 0) {
    return [
      ceu({ inicio, titulo: 'As perguntas estão chegando', cena: 'amanhecer-01' }),
      el('div', { class: 'pagina' }, el('p', { class: 'texto' }, 'Ainda não há nada publicado. Volte em breve.')),
    ];
  }

  // O conteúdo publicado acabou: avisa com delicadeza e convida a rever.
  return [
    ceu({ inicio, titulo: 'Você já leu todas as perguntas', cena: 'horizonte-01' }),
    el(
      'div',
      { class: 'pagina' },
      el('p', { class: 'texto' }, 'Outras estão a caminho. Enquanto isso, que tal rever as suas favoritas?'),
      el(
        'div',
        { class: 'acoes' },
        el('a', { class: 'botao cheio', href: '#/favoritas' }, icone('coracaoCheio'), 'Favoritas'),
        el('a', { class: 'botao', href: endereco(recebidas.at(-1))! }, icone('esquerda'), 'Anteriores'),
      ),
    ),
  ];
}
