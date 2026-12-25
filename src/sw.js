// Uso sem internet. O build preenche VERSAO e ARQUIVOS (veja vite.config.ts) e publica em /sw.js.

const VERSAO = '__VERSAO__';
const ARQUIVOS = ['__ARQUIVOS__'];

const APP = `app-${VERSAO}`;
const TEXTOS = 'textos';
const ICONES = 'icones';

const PERGUNTAS = '/data/perguntas.json';
/** Com internet lenta, depois desse tempo vale a cópia das perguntas. */
const ESPERA = 2500;

self.addEventListener('install', (evento) => {
  evento.waitUntil(guardarTudo().then(() => self.skipWaiting()));
});

self.addEventListener('activate', (evento) => {
  evento.waitUntil(apagarVersoesAntigas().then(() => self.clients.claim()));
});

self.addEventListener('fetch', (evento) => {
  const { request } = evento;
  if (request.method !== 'GET') return;
  const { origin, pathname } = new URL(request.url);

  if (request.destination === 'image' && pathname.startsWith('/vitrine/icones/')) {
    evento.respondWith(copiaEnquantoAtualiza(evento));
  } else if (origin !== self.location.origin) {
    return;
  } else if (pathname === PERGUNTAS) {
    evento.respondWith(redeOuCopia(evento));
  } else if (ARQUIVOS.includes(pathname)) {
    evento.respondWith(copiaOuRede(request, pathname));
  }
});

/** Se um arquivo falhar, nada muda e o navegador tenta de novo na próxima abertura. */
async function guardarTudo() {
  const novo = (caminho) => new Request(caminho, { cache: caminho.startsWith('/assets/') ? 'default' : 'no-cache' });
  const [app, textos] = await Promise.all([caches.open(APP), caches.open(TEXTOS)]);
  await Promise.all([app.addAll(ARQUIVOS.map(novo)), textos.add(novo(PERGUNTAS))]);
}

async function apagarVersoesAntigas() {
  const nomes = await caches.keys();
  await Promise.all(nomes.filter((n) => ![APP, TEXTOS, ICONES].includes(n)).map((n) => caches.delete(n)));
}

/** Arquivos do app: a cópia abre na hora, com ou sem internet. */
async function copiaOuRede(request, pathname) {
  const app = await caches.open(APP);
  return (await app.match(pathname)) ?? fetch(request);
}

/** Perguntas: a rede traz correções e novidades. Sem ela, ou se demorar, vale a cópia. */
async function redeOuCopia(evento) {
  const textos = await caches.open(TEXTOS);
  const copia = await textos.match(PERGUNTAS);
  const rede = fetch(evento.request).then(async (resposta) => {
    if (!resposta.ok) return copia ?? resposta;
    await textos.put(PERGUNTAS, resposta.clone());
    return resposta;
  });
  if (!copia) return rede;

  evento.waitUntil(rede.catch(() => {}));
  const demora = new Promise((pronto) => setTimeout(pronto, ESPERA, copia));
  return Promise.race([rede.catch(() => copia), demora]);
}

/** Ícones da vitrine: mostra a cópia e busca a versão atual para a próxima vez. */
async function copiaEnquantoAtualiza(evento) {
  const icones = await caches.open(ICONES);
  const copia = await icones.match(evento.request);
  const rede = fetch(evento.request).then(async (resposta) => {
    if (resposta.ok || resposta.type === 'opaque') await icones.put(evento.request, resposta.clone());
    return resposta;
  });
  if (!copia) return rede;

  evento.waitUntil(rede.catch(() => {}));
  return copia;
}
