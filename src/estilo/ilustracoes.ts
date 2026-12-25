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

/** Colina que atravessa a tela toda, com o ponto mais alto perto de x. */
const colina = (x: number, topo: number, cor: string) =>
  `<path d="M-400 240V${topo + 34}C${x - 340} ${topo + 34} ${x - 150} ${topo} ${x} ${topo}S${x + 340} ${topo + 34} 800 ${topo + 34}V240Z" fill="${cor}"/>`;

/** Pássaro pousado, virado para a direita. O giro negativo na escala vira para a esquerda. */
const passaro = (x: number, y: number, escala: number, corpo: string, asa: string, lado = 1) =>
  `<g transform="translate(${x} ${y}) scale(${escala * lado} ${escala})">
    <path d="M-34 10C-22 6-16-4-10-12-4-20 4-25 13-25 24-25 31-18 32-8 33 6 22 17 6 17-6 17-14 14-19 9L-36 18Z" fill="${corpo}"/>
    <path d="M31-15 42-10 31-6Z" fill="${LUZ}"/><circle cx="20" cy="-13" r="2.6" fill="${NOITE}"/>
    <path d="M-14 4C-10-6 0-9 12-5 10 5 0 11-14 4Z" fill="${asa}"/>
    <path d="M2 16v8M10 16v8" stroke="${LUZ}" stroke-width="2.6" stroke-linecap="round"/></g>`;

const estrela = (x: number, y: number, r: number) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${LAVANDA}"/>`;

const flor = (x: number, y: number, escala: number, petala: string) =>
  `<g transform="translate(${x} ${y}) scale(${escala})">${[0, 45, 90, 135, 180, 225, 270, 315]
    .map((g) => `<ellipse cy="-25" rx="10.5" ry="18" transform="rotate(${g})" fill="${petala}"/>`)
    .join('')}<circle r="13" fill="${LUZ_CLARA}"/></g>`;

const pinheiro = (x: number, y: number, escala: number, cor: string) =>
  `<path transform="translate(${x} ${y}) scale(${escala})" d="M0-44 14-20H7L20 4H-20L-7-20H-14Z" fill="${cor}" stroke="${cor}" stroke-width="4" stroke-linejoin="round"/>`;

// Os desenhos passam dos lados e de baixo do quadro, para preencher telas mais largas.
// Em cima, nada passa de y = 0: ali fica o título.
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

  'chuva-01': `
    ${nuvem(346, 42, 0.6, LONGE)}
    ${sol(272, 124, 48)}
    <g stroke="${PERTO}" stroke-width="5" stroke-linecap="round">
      <path d="M92 122 84 142M124 128 116 148M156 122 148 142M188 128 180 148M108 160 101 178M140 162 133 180M172 160 165 178M76 156 69 174"/></g>
    ${nuvem(136, 88, 1.35, LAVANDA)}
    ${nuvem(30, 60, 0.72, LONGE)}`,

  'passaros-01': `
    ${nuvem(44, 40, 0.6, LONGE)}
    ${sol(236, 126, 50)}
    <path d="M460 26C410 34 372 54 326 58M390 40C380 30 368 26 354 27" stroke="${MEIO}" stroke-width="8" stroke-linecap="round"/>
    <path d="M326 58C316 48 302 48 292 56 302 68 316 69 326 58Z" fill="${MEIO}"/>
    <path d="M-60 130C10 118 70 122 140 134" stroke="${MEIO}" stroke-width="9" stroke-linecap="round"/>
    <path d="M138 134C148 122 162 120 174 126 166 140 152 144 138 134Z" fill="${MEIO}"/>
    ${passaro(34, 100, 0.95, LAVANDA, PERTO)}${passaro(114, 108, 0.74, PAPEL, LAVANDA, -1)}${passaro(376, 20, 0.7, LAVANDA, PERTO, -1)}`,

  'rio-01': `
    ${sol(272, 90, 44)}
    ${colina(40, 96, LONGE)}
    <path d="M60 122H340V240H40Z" fill="${MEIO}"/>
    <g stroke="${PERTO}" stroke-width="5" stroke-linecap="round"><path d="M132 134h26M216 130h34M170 146h22M236 150h28M126 158h20"/></g>
    <path d="M-400 118C-200 112 40 114 84 124 112 130 108 144 96 158 78 180 74 240 74 240H-400ZM800 118C600 112 360 114 316 124 288 130 292 144 304 158 322 180 326 240 326 240H800Z" fill="${LONGE}"/>
    <path d="M78 134C92 98 142 78 200 78S308 98 322 134H296C286 112 248 98 200 98S114 112 104 134Z" fill="${PAPEL}"/>
    <path d="M84 92V120M124 62V98M200 50V84M276 62V98M316 92V120" stroke="${LAVANDA}" stroke-width="6" stroke-linecap="round"/>
    <path d="M78 98C98 66 146 50 200 50S302 66 322 98" stroke="${LAVANDA}" stroke-width="6" stroke-linecap="round"/>`,

  'flor-01': `
    ${sol(296, 108, 48)}
    ${colina(120, 148, LONGE)}
    <path d="M118 220C116 170 112 130 116 92M64 220C62 190 60 170 62 142M168 220C170 194 172 176 170 158" stroke="${PERTO}" stroke-width="7" stroke-linecap="round"/>
    <path d="M116 156C94 156 80 144 78 126 98 124 114 136 116 156ZM117 138C136 138 150 126 152 108 134 108 118 120 117 138Z" fill="${PERTO}"/>
    ${flor(116, 70, 1.12, LAVANDA)}${flor(60, 128, 0.62, MEIO)}${flor(172, 144, 0.52, MEIO)}`,

  'casa-01': `
    ${nuvem(70, 44, 0.62, LONGE)}
    ${sol(294, 92, 46)}
    ${colina(170, 120, LONGE)}
    <path d="M190 78V52H206V90" fill="${LAVANDA}"/>
    <path d="M104 98H216V160H104Z" fill="${PAPEL}"/>
    <path d="M160 48 232 104H88Z" fill="${PERTO}" stroke="${PERTO}" stroke-width="8" stroke-linejoin="round"/>
    <rect x="118" y="112" width="34" height="28" rx="4" fill="${LUZ}"/><path d="M135 112V140M118 126H152" stroke="${PAPEL}" stroke-width="4"/>
    <path d="M168 160V126A14 14 0 0 1 196 126V160Z" fill="${MEIO}"/><circle cx="190" cy="136" r="2.4" fill="${LUZ}"/>
    ${pinheiro(58, 130, 0.9, MEIO)}${pinheiro(28, 136, 0.62, MEIO)}
    <path d="M-400 240V160C-200 148 20 142 180 146S520 162 800 158V240Z" fill="${MEIO}"/>
    <path d="M168 146H196C198 166 214 200 232 240H150C160 200 168 170 168 146Z" fill="${LAVANDA}"/>`,

  'mundos-01': `
    <g stroke="${LONGE}" stroke-width="4"><ellipse cx="200" cy="130" rx="106" ry="70"/><ellipse cx="200" cy="130" rx="160" ry="98"/><ellipse cx="200" cy="130" rx="218" ry="122"/></g>
    ${sol(200, 130, 42)}
    <circle cx="110" cy="93" r="12" fill="${LAVANDA}"/><circle cx="290" cy="93" r="8" fill="${PERTO}"/>
    <g transform="translate(326 70) rotate(-18)"><circle r="17" fill="${PERTO}"/><ellipse rx="30" ry="8" stroke="${LAVANDA}" stroke-width="5"/><path d="M-17 0A17 17 0 0 1 17 0Z" fill="${PERTO}"/></g>
    <circle cx="54" cy="90" r="15" fill="${MEIO}"/><path d="M42 84H67M40 95H68" stroke="${PERTO}" stroke-width="4" stroke-linecap="round"/>
    <path d="M150 42 96 18" stroke="${MEIO}" stroke-width="7" stroke-linecap="round"/><circle cx="154" cy="44" r="6.5" fill="${LUZ_CLARA}"/>
    ${[[18, 40, 3], [70, 48, 2], [246, 24, 2.6], [288, 44, 2], [386, 104, 2.6], [262, 62, 1.8], [-40, 60, 2.6], [440, 36, 2.6], [372, 26, 2]].map(([x, y, r]) => estrela(x!, y!, r!)).join('')}`,

  'montanha-01': `
    ${nuvem(52, 44, 0.62, LONGE)}
    ${sol(270, 95, 46)}
    <path d="M-60 240 78 84 206 240ZM250 240 366 104 480 240Z" fill="${LONGE}" stroke="${LONGE}" stroke-width="10" stroke-linejoin="round"/>
    <path d="M60 240 184 54 308 240Z" fill="${PERTO}" stroke="${PERTO}" stroke-width="10" stroke-linejoin="round"/>
    <path d="M184 54 218 105 202 98 188 112 172 98 154 106 150 104Z" fill="${PAPEL}" stroke="${PAPEL}" stroke-width="10" stroke-linejoin="round"/>
    <path d="M-400 240V156C-240 142-80 160 40 154S250 142 360 152 620 164 800 152V240Z" fill="${MEIO}"/>
    ${pinheiro(60, 158, 0.72, NOITE)}${pinheiro(92, 160, 0.5, NOITE)}${pinheiro(334, 158, 0.62, NOITE)}`,

  'arvore-01': `
    ${sol(300, 104, 46)}
    ${colina(130, 140, LONGE)}
    <path d="M122 170C126 140 126 120 122 92H142C138 120 140 140 146 170Z" fill="${LAVANDA}" stroke="${LAVANDA}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/>
    <g fill="${MEIO}"><circle cx="88" cy="76" r="30"/><circle cx="178" cy="78" r="28"/></g>
    <g fill="${PERTO}"><circle cx="104" cy="52" r="32"/><circle cx="160" cy="50" r="32"/><circle cx="132" cy="36" r="34"/><circle cx="132" cy="72" r="30"/></g>
    <g fill="${LUZ_CLARA}"><circle cx="98" cy="54" r="6"/><circle cx="132" cy="30" r="6"/><circle cx="164" cy="52" r="6"/><circle cx="130" cy="74" r="6"/><circle cx="82" cy="84" r="6"/><circle cx="182" cy="86" r="6"/></g>`,

  'farol-01': `
    <path d="M118 46 800 4V122Z" fill="${LONGE}"/>
    ${sol(304, 118, 44)}
    <path d="M-400 122H800V240H-400Z" fill="${LONGE}"/>
    <g stroke="${MEIO}" stroke-width="5" stroke-linecap="round"><path d="M200 136h36M250 150h52M344 136h40M-60 138h50M420 146h50"/></g>
    <path d="M-400 240V170C-100 170 0 122 60 122H146C184 124 192 150 214 240Z" fill="${MEIO}"/>
    <path d="M86 126 94 60H128L136 126Z" fill="${PAPEL}"/><path d="M92.4 73H129.600L131.8 91H90.200ZM88 109H134L136 126H86Z" fill="${PERTO}"/>
    <rect x="97" y="34" width="28" height="24" fill="${LUZ}"/><path d="M111 34V58" stroke="${PAPEL}" stroke-width="4"/>
    <path d="M88 60H134" stroke="${LAVANDA}" stroke-width="8" stroke-linecap="round"/>
    <path d="M94 34C96 20 104 14 111 12 118 14 126 20 128 34Z" fill="${PERTO}"/>`,

  'pipa-01': `
    ${nuvem(330, 40, 0.62, LONGE)}${nuvem(40, 96, 0.72, LONGE)}
    ${sol(276, 118, 48)}
    <path d="M128 78C112 112 74 116 66 146S100 190 60 230" stroke="${LAVANDA}" stroke-width="3" stroke-linecap="round"/>
    <g transform="translate(140 52) rotate(24)">
      <path d="M0-46 34-4 0 46-34-4Z" fill="${PERTO}"/><path d="M0-46 34-4H0ZM0 46-34-4H0Z" fill="${LAVANDA}"/>
      <path d="M0-46 34-4 0 46-34-4Z" stroke="${PAPEL}" stroke-width="5" stroke-linejoin="round"/></g>
    <g fill="${LUZ_CLARA}" stroke="${LUZ_CLARA}" stroke-width="3" stroke-linejoin="round">
      <path d="M103 110 89 101 87 117ZM103 110 117 103 119 119Z"/><path d="M73 134 57 131 64 146ZM73 134 82 120 91 133Z"/></g>`,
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
