// Lugar das telas das etapas 3 e 4. Cada uma sai daqui quando ganhar o próprio arquivo.

import { el } from '../dom';
import { NOMES } from '../menu';
import { ceu, voltarParaHoje } from './ceu';

const TELAS = {
  caminho: { titulo: NOMES.caminho, cena: 'trilha-01', texto: 'Aqui vão ficar as perguntas que você já recebeu, nas quatro partes do livro.' },
  favoritas: { titulo: NOMES.favoritas, cena: 'broto-01', texto: 'Aqui vão ficar as perguntas que você guardar.' },
  'outros-apps': { titulo: NOMES['outros-apps'], cena: 'vento-01', texto: 'Aqui vão ficar os outros apps da Sprint Codes.' },
  sobre: { titulo: 'Sobre', cena: 'amanhecer-01', texto: 'Aqui vão ficar a fonte dos textos, o contato e a privacidade.' },
};

export function telaEmBreve(tela: keyof typeof TELAS): Node[] {
  const { titulo, cena, texto } = TELAS[tela];
  return [
    ceu({ inicio: voltarParaHoje(), acima: el('p', { class: 'numero' }, 'Em breve'), titulo, cena }),
    el('div', { class: 'pagina' }, el('p', { class: 'texto' }, texto)),
  ];
}
