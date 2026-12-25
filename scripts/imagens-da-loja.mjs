// Gera em loja/ as imagens da página na Google Play: ícone, destaque e capturas de tela.
// As capturas são do app compilado, aberto em um Chromium controlado pelo Playwright.
//
//   npm run loja
//
// Se alguma pergunta mostrada ainda for rascunho, as capturas vão para
// loja/capturas-provisorias/ e não podem ser enviadas para a Google Play.

import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { build, preview } from 'vite';
import { lerConteudo, paraOApp } from './regras-conteudo.mjs';

const raiz = fileURLToPath(new URL('..', import.meta.url));
const daLoja = (...partes) => path.join(raiz, 'loja', ...partes);

const HOJE = '2027-03-15';
const FAVORITAS = [1, 5, 10];

/** A segunda linha da frase sai em amarelo, como no nome do app. */
const CAPTURAS = [
  { nome: '1-hoje', frase: ['Leia em um minuto,', 'pense o dia inteiro'], recebidas: 1 },
  { nome: '2-reflexao', frase: ['A resposta do livro', 'e uma reflexão curta'], recebidas: 10, ate: '.acoes' },
  { nome: '3-caminho', frase: ['Reveja as perguntas', 'que já recebeu'], recebidas: 12, endereco: '#/caminho' },
  { nome: '4-favoritas', frase: ['Guarde as que', 'falam com você'], recebidas: 12, endereco: '#/favoritas' },
  { nome: '5-compartilhar', frase: ['Compartilhe em', 'uma imagem pronta'], recebidas: 10, imagem: true },
  { nome: '6-letra', frase: ['Aumente a letra', 'quando precisar'], recebidas: 10, letra: 3 },
];

let chromium;
try {
  ({ chromium } = createRequire(import.meta.url)('playwright'));
} catch {
  console.error('Falta o Playwright. Rode "npm install --no-save playwright" e "npx playwright install chromium".');
  process.exit(1);
}

const { perguntas } = await lerConteudo();
const mostradas = perguntas.slice(0, Math.max(...CAPTURAS.map((c) => c.recebidas)));
const provisorias = mostradas.some((p) => p.situacao !== 'aprovado');
const conteudo = paraOApp(mostradas.map((p) => ({ ...p, situacao: 'aprovado' })));

const temporaria = await mkdtemp(path.join(tmpdir(), 'loja-'));
await build({ root: raiz, logLevel: 'warn', build: { outDir: temporaria, emptyOutDir: true } });
const servidor = await preview({ root: raiz, build: { outDir: temporaria }, preview: { port: 5180 } });
const app = servidor.resolvedUrls.local[0];
const navegador = await chromium.launch();

/** Abre o app em um celular de 360 px e devolve a foto da tela, ou a imagem de compartilhar. */
async function fotografar({ recebidas, endereco = '', letra = 0, ate, imagem }) {
  const celular = await navegador.newContext({
    viewport: { width: 360, height: 660 },
    deviceScaleFactor: 2.2,
    isMobile: true,
    hasTouch: true,
    locale: 'pt-BR',
    reducedMotion: 'reduce',
    serviceWorkers: 'block',
  });
  const pagina = await celular.newPage();
  await pagina.clock.setFixedTime(new Date(`${HOJE}T08:00:00`));
  await pagina.route('**/data/perguntas.json', (pedido) => pedido.fulfill({ json: conteudo }));
  await pagina.addInitScript(
    ([liberadas, favoritas, nivel]) => {
      localStorage.setItem('respostas-de-luz.liberadas', JSON.stringify(liberadas));
      localStorage.setItem('respostas-de-luz.favoritas', JSON.stringify(favoritas));
      localStorage.setItem('respostas-de-luz.letra', String(nivel));
    },
    [
      mostradas.slice(0, recebidas).map((p, i) => ({ id: p.id, dia: i === recebidas - 1 ? HOJE : '2027-01-01' })),
      FAVORITAS.filter((id) => mostradas.some((p) => p.id === id)),
      letra,
    ],
  );
  await pagina.goto(app + endereco);
  await pagina.locator('#abertura').click();
  await pagina.waitForSelector('#abertura', { state: 'detached' });
  await pagina.evaluate(() => document.fonts.ready);

  let foto;
  if (imagem) {
    const [arquivo] = await Promise.all([
      pagina.waitForEvent('download'),
      pagina.getByRole('button', { name: 'Compartilhar' }).click(),
    ]);
    foto = await readFile(await arquivo.path());
  } else {
    // Rola até o elemento ficar logo acima do menu.
    if (ate) {
      await pagina.locator(ate).evaluate((e) => {
        const menu = document.querySelector('#menu').getBoundingClientRect();
        scrollTo(0, scrollY + e.getBoundingClientRect().bottom - menu.top + 24);
      });
    }
    foto = await pagina.screenshot();
  }
  await celular.close();
  return foto.toString('base64');
}

const fonte = (await readFile(path.join(raiz, 'src/estilo/fontes/baloo-2-latin.woff2'))).toString('base64');
const montagem = await navegador.newPage();

/** Desenha um HTML do tamanho exato pedido e guarda em PNG, sem transparência. */
async function desenhar(arquivo, largura, altura, html) {
  await montagem.setViewportSize({ width: largura, height: altura });
  await montagem.setContent(`<style>
    @font-face { font-family: 'Baloo 2'; font-weight: 400 800; src: url(data:font/woff2;base64,${fonte}) }
    * { margin: 0; box-sizing: border-box }
    svg, img { display: block }
  </style>${html}`);
  await montagem.evaluate(async () => {
    await document.fonts.load("800 90px 'Baloo 2'");
    await Promise.all([...document.images].map((i) => i.decode()));
  });
  await montagem.screenshot({ path: arquivo });
}

const captura = ([branca, amarela], foto) => `<style>
  body { display: flex; flex-direction: column; align-items: center; background: #2a2468 }
  p { height: 372px; padding-top: 112px; font: 800 88px/1.1 'Baloo 2'; text-align: center; white-space: nowrap; color: #fff }
  span { display: block; color: #ffc533 }
  img { width: 816px; border: 12px solid #cfcbf2; border-radius: 68px }
</style><p>${branca} <span>${amarela}</span></p><img src="data:image/png;base64,${foto}" />`;

const pasta = daLoja(provisorias ? 'capturas-provisorias' : 'capturas');
await rm(daLoja('capturas-provisorias'), { recursive: true, force: true });
await mkdir(pasta, { recursive: true });
const fotos = await Promise.all(CAPTURAS.map(fotografar));
for (const [i, { nome, frase }] of CAPTURAS.entries()) {
  await desenhar(path.join(pasta, `${nome}.png`), 1080, 1920, captura(frase, fotos[i]));
}

await desenhar(daLoja('destaque-1024x500.png'), 1024, 500, await readFile(daLoja('destaque.svg'), 'utf8'));

// A Google Play pede o ícone em PNG de 32 bits, por isso ele sai de um canvas.
const icone = await montagem.evaluate(
  async (svg) => {
    const imagem = new Image();
    imagem.src = `data:image/svg+xml,${encodeURIComponent(svg)}`;
    await imagem.decode();
    const canvas = Object.assign(document.createElement('canvas'), { width: 512, height: 512 });
    canvas.getContext('2d').drawImage(imagem, 0, 0, 512, 512);
    return canvas.toDataURL('image/png').split(',')[1];
  },
  await readFile(path.join(raiz, 'public/icons/icone.svg'), 'utf8'),
);
await writeFile(daLoja('icone-512.png'), Buffer.from(icone, 'base64'));

await navegador.close();
await servidor.close();
await rm(temporaria, { recursive: true });
console.log(`Imagens prontas em loja/. Capturas em ${path.relative(raiz, pasta)}/.`);
if (provisorias) {
  console.log('Capturas provisórias: mostram perguntas em rascunho. Rode de novo depois da aprovação, antes de enviar.');
}
