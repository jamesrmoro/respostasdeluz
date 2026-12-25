import { version } from '../../package.json';
import { CONTATO } from '../config';
import { buscarVitrine, vitrineGuardada } from '../dados/vitrine';
import { el } from '../dom';
import { icone, type NomeIcone } from '../estilo/icones';
import { ceu, voltar } from './ceu';
import { botoesDeContato } from './contato';

export function telaSobre(): Node[] {
  const contato = el('div', {}, botoesDeContato(vitrineGuardada()?.contato ?? CONTATO));
  void buscarVitrine().then((atual) => atual && contato.replaceChildren(botoesDeContato(atual.contato)));

  return [
    ceu({ inicio: voltar(), titulo: 'Sobre', cena: 'amanhecer-01' }),
    el(
      'div',
      { class: 'pagina sobre' },
      bloco(
        'sol',
        'O app',
        el('p', {}, 'Uma pergunta de O Livro dos Espíritos por dia, com a resposta do livro e uma reflexão para levar com você.'),
      ),
      bloco(
        'livro',
        'De onde vêm os textos',
        el('p', {}, 'As respostas são de O Livro dos Espíritos, de Allan Kardec. A tradução é própria, feita do francês, da 2ª edição (Paris, 1860).'),
        el('p', {}, 'A reflexão é do app e não faz parte do livro.'),
      ),
      bloco(
        'cadeado',
        'Privacidade',
        el('p', {}, 'Sem cadastro, sem anúncios e sem rastreadores. O que você lê e guarda fica só neste aparelho.'),
        el('a', { class: 'link', href: '/privacidade/' }, 'Política de privacidade', icone('direita')),
      ),
      bloco('conversa', 'Contato', contato),
      el('p', { class: 'versao' }, `Respostas de Luz ${version}`, el('br'), 'Sprint Codes'),
    ),
  ];
}

function bloco(desenho: NomeIcone, titulo: string, ...filhos: Node[]): HTMLElement {
  return el('section', {}, el('h2', { class: 'rotulo' }, icone(desenho), titulo), ...filhos);
}
