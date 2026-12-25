import type { Contato } from '../dados/vitrine';
import { el } from '../dom';
import { icone } from '../estilo/icones';

/** Os botões de contato que estiverem preenchidos: e-mail, WhatsApp ou os dois. */
export function botoesDeContato({ email, whatsapp }: Contato): HTMLElement {
  return el(
    'div',
    { class: 'acoes' },
    email &&
      el('a', { class: 'botao', href: `mailto:${email}?subject=Respostas%20de%20Luz` }, icone('email'), 'E-mail'),
    whatsapp &&
      el(
        'a',
        { class: 'botao', href: `https://wa.me/${whatsapp}`, target: '_blank', rel: 'noopener' },
        icone('conversa'),
        'WhatsApp',
      ),
  );
}
