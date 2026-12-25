import { el } from './dom';
import { icone, type NomeIcone } from './estilo/icones';
import { ABAS, type Aba } from './rotas';

export const NOMES: Record<Aba, string> = {
  hoje: 'Hoje',
  caminho: 'Caminho',
  favoritas: 'Favoritas',
  'outros-apps': 'Outros apps',
};

const ICONES: Record<Aba, NomeIcone> = {
  hoje: 'sol',
  caminho: 'caminho',
  favoritas: 'coracaoCheio',
  'outros-apps': 'apps',
};

export function desenharMenu(telaAtual: string): void {
  document.querySelector('#menu')!.replaceChildren(
    ...ABAS.map((aba) =>
      el(
        'a',
        { href: `#/${aba}`, 'aria-current': aba === telaAtual ? 'page' : undefined },
        el('span', {}, icone(ICONES[aba])),
        NOMES[aba],
      ),
    ),
  );
}
