import { alternarFavorita, lerFavoritas } from '../dados/favoritas';
import type { Pergunta } from '../dados/perguntas';
import type { Situacao } from '../dados/progresso';
import { el } from '../dom';
import { icone } from '../estilo/icones';
import { ceu } from './ceu';

export function telaFavoritas({ deHoje, recebidas }: Situacao): Node[] {
  // Da guardada por último à primeira. Pergunta retirada do ar não aparece.
  const guardadas = lerFavoritas()
    .reverse()
    .flatMap((id) => recebidas.find((p) => p.id === id) ?? []);

  return [
    ceu({ titulo: 'Favoritas', cena: 'broto-01' }),
    el(
      'div',
      { class: 'pagina' },
      ...(guardadas.length > 0
        ? [el('ul', { class: 'guardadas' }, ...guardadas.map((p) => guardada(p, p === deHoje)))]
        : [
            el('p', { class: 'texto' }, 'Toque em Favoritar no fim da leitura e a pergunta fica guardada aqui.'),
            el('div', { class: 'acoes' }, el('a', { class: 'botao cheio', href: '#/hoje' }, icone('sol'), 'Ler a de hoje')),
          ]),
    ),
  ];
}

/** Ao remover, o cartão fica na tela com a opção de desfazer até a pessoa sair daqui. */
function guardada(p: Pergunta, ehDeHoje: boolean): HTMLElement {
  const botao = el('button', { class: 'link', type: 'button', click: () => mostrar(alternarFavorita(p.id)) });
  const cartao = el(
    'li',
    {},
    el(
      'a',
      { href: ehDeHoje ? '#/hoje' : `#/pergunta/${p.id}` },
      el('small', {}, `Pergunta ${p.id}`),
      p.pergunta,
    ),
    botao,
  );
  const mostrar = (estaGuardada: boolean) => {
    cartao.classList.toggle('removida', !estaGuardada);
    botao.replaceChildren(icone(estaGuardada ? 'fechar' : 'desfazer'), estaGuardada ? 'Remover' : 'Desfazer');
    botao.setAttribute('aria-label', `${botao.textContent}: pergunta ${p.id}`);
  };
  mostrar(true);
  return cartao;
}
