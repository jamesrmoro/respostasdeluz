// Cenas suaves de luz, natureza e céu, em estilo flat e só com as cores da marca.
// Em todas, o sol é o do logo e nasce detrás das páginas do livro.

import { svg } from '../dom';

const NOITE = '#2A2468';
const LONGE = '#3A3385';
const MEIO = '#4D46A3';
const PERTO = '#6A62C2';
const LAVANDA = '#CFCBF2';
const LUZ = '#FFC533';
const LUZ_CLARA = '#FFE08A';
const PAPEL = '#FFFBF2';

/** O sol do logo, com centro em (x, y) e raio r. */
function sol(x: number, y: number, r: number): string {
  return `<g class="sol"><g transform="translate(${x} ${y}) scale(${r / 98})">
    <circle r="98" fill="${LUZ}"/>
    <path class="raios" d="M0-134V-176M82-106 108-139M-82-106-108-139M130-32 171-43M-130-32-171-43"
      stroke="${LUZ}" stroke-width="30" stroke-linecap="round"/></g></g>`;
}

const nuvem = (x: number, y: number, escala: number, cor: string) =>
  `<g transform="translate(${x} ${y}) scale(${escala})" fill="${cor}">
    <rect x="-52" y="-12" width="104" height="26" rx="13"/><circle cx="-18" cy="-14" r="19"/><circle cx="12" cy="-20" r="25"/></g>`;

/** Um fio com a ponta redonda, girado em torno da origem. É a peça do dente-de-leão. */
const fio = (graus: number, comprimento: number) =>
  `<g transform="rotate(${graus})"><path d="M0 0V-${comprimento}"/><circle cy="-${comprimento}" r="1.6" fill="${LAVANDA}"/></g>`;

const semente = (x: number, y: number, giro: number, escala: number) =>
  `<g transform="translate(${x} ${y}) rotate(${giro}) scale(${escala})" stroke="${LAVANDA}" stroke-width="2" stroke-linecap="round">
    <path d="M0 20V0"/>${[-78, -52, -26, 0, 26, 52, 78].map((g) => fio(g, 14)).join('')}
    <ellipse cy="22" rx="3" ry="5.5" fill="${LUZ_CLARA}" stroke="none"/></g>`;

// Os desenhos passam das bordas do quadro de propósito, para preencher telas mais largas.
const CENAS: Record<string, string> = {
  'amanhecer-01': `
    ${nuvem(58, 76, 0.8, LONGE)}${nuvem(346, 48, 0.62, LONGE)}
    ${sol(200, 128, 56)}
    ${nuvem(372, 134, 0.92, MEIO)}${nuvem(30, 140, 0.92, MEIO)}`,

  'horizonte-01': `
    ${sol(200, 112, 54)}
    <path d="M-400 114H800V240H-400Z" fill="${LONGE}"/>
    <g stroke="${MEIO}" stroke-width="5" stroke-linecap="round"><path d="M22 130h46M84 139h22M262 138h30M-60 138h40M420 130h50"/></g>
    <g stroke="${LUZ}" stroke-width="7" stroke-linecap="round"><path d="M158 127h84M172 141h56M184 155h32"/></g>
    <path d="M346 74v31h-21ZM351 81v24h13Z" fill="${PAPEL}"/><path d="M317 109h56l-9 13h-38Z" fill="${LAVANDA}"/>`,

  'trilha-01': `
    ${sol(306, 92, 44)}
    <path d="M-400 240V120C-260 96-120 134 0 120S150 72 250 82 420 126 560 110 720 122 800 112V240Z" fill="${LONGE}"/>
    <path d="M208 128C194 114 212 106 220 100 228 94 218 88 222 80H229C227 89 238 95 230 103 221 111 212 116 224 130Z" fill="${LAVANDA}"/>
    <path d="M-400 240V152C-240 128-100 152 20 142S210 110 330 130 560 158 800 140V240Z" fill="${MEIO}"/>
    <path d="M168 240C156 186 112 172 124 154 134 139 184 138 196 121H214C210 143 170 146 166 158 162 170 214 178 242 240Z" fill="${LAVANDA}"/>
    <g stroke="${PERTO}" stroke-width="4" stroke-linecap="round"><path d="M78 138 72 126M84 137V122M90 138 97 127M262 126 257 116M268 126V113M274 127 280 118"/></g>`,

  'broto-01': `
    ${sol(292, 112, 46)}
    <path d="M-400 240V170C-160 170-40 138 130 138S360 158 800 170V240Z" fill="${LONGE}"/>
    <path d="M128 152C126 124 130 100 148 76" stroke="${LAVANDA}" stroke-width="8" stroke-linecap="round"/>
    <path d="M130 114C102 116 82 102 76 76 104 72 126 86 130 114Z" fill="${PERTO}"/>
    <path d="M144 82C142 52 162 32 194 30 196 60 176 82 144 82Z" fill="${LAVANDA}"/>`,

  'vento-01': `
    <g stroke="${LONGE}" stroke-width="7" stroke-linecap="round">
      <path d="M-60 34H128C146 34 146 10 130 10 121 10 117 17 119 24M140 126H192C208 126 208 105 194 105 186 105 183 111 184 117"/></g>
    ${sol(304, 134, 48)}
    <path d="M62 240C64 186 72 142 92 92" stroke="${PERTO}" stroke-width="7" stroke-linecap="round"/>
    <g transform="translate(94 84)" stroke="${LAVANDA}" stroke-width="2" stroke-linecap="round">
      ${[-168, -144, -120, -96, -72, -48, -24, 0, 24, 120, 144, 168].map((g) => fio(g, 34)).join('')}
      <circle r="8" fill="${LUZ_CLARA}" stroke="none"/></g>
    ${semente(160, 72, 68, 1.1)}${semente(212, 44, 48, 1)}${semente(268, 26, 62, 0.85)}`,
};

export function ilustracao(nome: string): Element {
  const cena = CENAS[nome] ?? CENAS['amanhecer-01'];
  return svg(`<svg class="desenho" viewBox="0 0 400 190" preserveAspectRatio="xMidYMax meet" fill="none">${cena}</svg>`);
}

/** A borda de cima das páginas, com a mesma curva do livro do logo. */
export function bordaDoLivro(): Element {
  return svg(`<svg class="borda" viewBox="0 0 400 44" preserveAspectRatio="none" fill="${PAPEL}">
    <path d="M-20 14C0 11 0 11.6 0 11.6 72-6.4 150-.4 200 41.6 250-.4 328-6.4 400 11.6L420 14V70H-20Z"
      stroke="${NOITE}" stroke-width="14" paint-order="stroke" vector-effect="non-scaling-stroke"/></svg>`);
}
