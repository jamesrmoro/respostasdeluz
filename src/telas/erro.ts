import { el } from '../dom';
import { icone } from '../estilo/icones';
import { ceu } from './ceu';

export function telaErro(tentarDeNovo: () => void): Node[] {
  return [
    ceu({ inicio: el('span'), titulo: 'Não foi possível carregar', cena: 'horizonte-01' }),
    el(
      'div',
      { class: 'pagina' },
      el('p', { class: 'texto' }, 'Confira a sua internet e tente de novo.'),
      el(
        'div',
        { class: 'acoes' },
        el('button', { class: 'botao cheio', type: 'button', click: tentarDeNovo }, icone('repetir'), 'Tentar de novo'),
      ),
    ),
  ];
}
