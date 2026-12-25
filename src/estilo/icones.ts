// Ícones flat, desenhados em uma grade de 24 com os mesmos cantos redondos do logo.

import { svg } from '../dom';

const TRACO = 'fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"';
const CORACAO =
  'M12 20.3C8.6 18.2 3 14 3 9.2A4.7 4.7 0 0 1 7.7 4.5c1.8 0 3.4 1 4.3 2.5a5 5 0 0 1 4.3-2.5A4.7 4.7 0 0 1 21 9.2c0 4.8-5.6 9-9 11.1Z';

const DESENHOS = {
  sol: `<circle cx="12" cy="12" r="4.8" fill="currentColor"/>
    <path ${TRACO} d="M12 2.4v1.4M12 20.2v1.4M2.4 12h1.4M20.2 12h1.4M5.2 5.2l1 1M17.8 17.8l1 1M5.2 18.8l1-1M17.8 6.2l1-1"/>`,
  caminho: `<path ${TRACO} d="M8 19h7a3.5 3.5 0 0 0 0-7H9a3.5 3.5 0 0 1 0-7h7"/>
    <circle cx="5.4" cy="19" r="2.9" fill="currentColor"/><circle cx="18.6" cy="5" r="2.9" fill="currentColor"/>`,
  coracao: `<path ${TRACO} d="${CORACAO}"/>`,
  coracaoCheio: `<path ${TRACO} style="fill:currentColor" d="${CORACAO}"/>`,
  apps: `<g fill="currentColor"><rect x="3" y="3" width="7.8" height="7.8" rx="2.4"/><rect x="13.2" y="3" width="7.8" height="7.8" rx="2.4"/>
    <rect x="3" y="13.2" width="7.8" height="7.8" rx="2.4"/><rect x="13.2" y="13.2" width="7.8" height="7.8" rx="2.4"/></g>`,
  sobre: `<circle ${TRACO} cx="12" cy="12" r="9"/><path ${TRACO} d="M12 11.4v5"/><circle cx="12" cy="7.6" r="1.5" fill="currentColor"/>`,
  compartilhar: `<path ${TRACO} d="m8.4 10.7 7.2-4M8.4 13.3l7.2 4"/>
    <g fill="currentColor"><circle cx="6" cy="12" r="3.2"/><circle cx="18" cy="5.4" r="3.2"/><circle cx="18" cy="18.6" r="3.2"/></g>`,
  livro: `<path fill="currentColor" d="M11 7.4C8.6 5.6 5.5 5.2 2 6v12.4c3.4-.8 6.6-.4 9 1.3V7.4ZM13 7.4c2.4-1.8 5.5-2.2 9-1.4v12.4c-3.4-.8-6.6-.4-9 1.3V7.4Z"/>`,
  reflexo: `<path fill="currentColor" d="M6.4 13a5.6 5.6 0 0 1 11.2 0Z"/>
    <path ${TRACO} d="M12 3v.8M4.9 6l.6.6M19.1 6l-.6.6M3.4 16.6h17.2M8 20.4h8"/>`,
  cadeado: `<path ${TRACO} d="M8 10.5V7.4a4 4 0 0 1 8 0v3.1"/><rect x="4.4" y="10.2" width="15.2" height="11" rx="3.4" fill="currentColor"/>`,
  conversa: `<path fill="currentColor" d="M12 3.4c5.3 0 9.4 3.6 9.4 8.1s-4.1 8.1-9.4 8.1c-1 0-2-.1-2.9-.4l-4 1.9c-.6.3-1.2-.3-1-.9l.9-3.2c-1.5-1.4-2.4-3.3-2.4-5.5 0-4.5 4.1-8.1 9.4-8.1Z"/>`,
  email: `<rect ${TRACO} x="3" y="5" width="18" height="14" rx="3.4"/><path ${TRACO} d="m4.5 7.5 7.5 5.5 7.5-5.5"/>`,
  esquerda: `<path ${TRACO} d="m14.5 5-7 7 7 7"/>`,
  direita: `<path ${TRACO} d="m9.5 5 7 7-7 7"/>`,
  abaixo: `<path ${TRACO} d="m5 9 7 7 7-7"/>`,
  repetir: `<path ${TRACO} d="M19.5 12a7.5 7.5 0 1 1-2.3-5.4M19.5 3.4v4h-4"/>`,
  desfazer: `<path ${TRACO} d="M8.5 5 4.5 9l4 4M5 9h9.5a5 5 0 0 1 0 10H9"/>`,
  fechar: `<path ${TRACO} d="m6 6 12 12M18 6 6 18"/>`,
} as const;

export type NomeIcone = keyof typeof DESENHOS;

export function icone(nome: NomeIcone): Element {
  return svg(`<svg class="icone" viewBox="0 0 24 24" aria-hidden="true">${DESENHOS[nome]}</svg>`);
}
