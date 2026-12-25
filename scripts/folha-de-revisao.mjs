// Gera conteudo/folha-de-revisao.html: uma página para quem vai aprovar os textos. É um
// arquivo só, que abre no celular ou no computador. As marcações ficam no aparelho de quem
// revisa e saem em um recado pronto para enviar.
//
//   npm run folha

import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { lerConteudo } from './regras-conteudo.mjs';

const raiz = new URL('../', import.meta.url);
const DESTINO = fileURLToPath(new URL('conteudo/folha-de-revisao.html', raiz));
const LIVRO = 'https://bibliadocaminho.com/TK_PDFs/Lde1860/LdeIndex.pdf';

const html = (texto) => texto.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
const fala = ({ pergunta, resposta }) => `<p><strong>${html(pergunta)}</strong></p><p>${html(resposta)}</p>`;
const textos = (p) => [p, ...p.subitens].map(fala).join('');
const linkDaPagina = ({ pagina, imagem }) =>
  imagem ? ` <a href="${html(imagem)}" target="_blank" rel="noopener">página ${pagina}</a>` : '';

/** Muda quando algum texto da ficha muda. Assim, uma marcação só vale para o texto que a pessoa leu. */
const versao = (p) =>
  createHash('sha256').update(textos(p.original) + textos(p) + p.reflexao).digest('hex').slice(0, 8);

const ficha = (p) => `
<article data-id="${p.id}" data-versao="${versao(p)}">
  <h2>${p.id} <small>Parte ${p.parte}, capítulo ${p.capitulo}</small></h2>
  ${p.nota ? `<p class="nota"><strong>Atenção.</strong> ${html(p.nota)}</p>` : ''}
  <div class="lado">
    <section lang="fr"><h3 lang="pt-BR">Francês${linkDaPagina(p.original)}</h3>${textos(p.original)}</section>
    <section><h3>Tradução</h3>${textos(p)}</section>
  </div>
  <section class="reflexao"><h3>Reflexão do app</h3><p>${html(p.reflexao)}</p></section>
  <div class="voto">
    <label><input type="radio" name="p${p.id}" value="sim" /> Aprovo</label>
    <label><input type="radio" name="p${p.id}" value="mudar" /> Precisa mudar</label>
    <textarea aria-label="O que mudar na ${p.id}" placeholder="O que mudar?" rows="2" hidden></textarea>
  </div>
</article>`;

const estilo = `
*{box-sizing:border-box}body{margin:0;background:#fffbf2;color:#2a2468;font:500 1.0625rem/1.5 'Baloo 2',sans-serif;padding-bottom:110px}
header,article{max-width:900px;margin:0 auto;padding:24px 20px}header{background:#2a2468;color:#fff;max-width:none}header>*{max-width:860px;margin-inline:auto}
h1{font-size:1.875rem;line-height:1.1}h1 span{color:#ffc533}h1,h2,h3,p{margin-block:0}header p,header ol{margin-block:12px 0;color:#cfcbf2}header a{color:#ffc533}ol{padding-left:22px}
article{border-top:3px solid #eceafb}h2{font-size:1.75rem;line-height:1.2}h2 small{font-size:1rem;color:#5b5596;font-weight:600}h3{margin-top:16px;font-size:.9375rem;color:#5b5596}h3 a{display:inline-block;margin:-12px 0;padding:12px 10px;color:inherit}
.lado{display:grid;gap:0 32px}@media(min-width:720px){.lado{grid-template-columns:1fr 1fr}}section p+p{margin-top:4px}section p+p+p{margin-top:14px}section p+p+p+p{margin-top:4px}[lang=fr]{color:#5b5596}
.nota{margin-top:12px;padding:10px 14px;border-left:5px solid #ffc533;background:#fff3cf}.reflexao{margin-top:16px;padding:2px 18px 16px;border-radius:20px;background:#eceafb}
.voto{display:flex;flex-wrap:wrap;gap:10px;margin-top:16px}label,button,.voto a{display:inline-flex;align-items:center;gap:8px;min-height:48px;padding:6px 14px;border:2px solid #2a2468;border-radius:24px;background:none;color:inherit;font:700 1.0625rem 'Baloo 2',sans-serif;cursor:pointer;text-decoration:none}
label:has(:checked),button{background:#ffc533}[type=radio]{width:20px;height:20px;margin:0;accent-color:#2a2468}textarea,#nome{width:100%;padding:10px 14px;border:2px solid #2a2468;border-radius:16px;font:inherit;color:inherit;background:#fff}
footer{position:fixed;inset:auto 0 0;display:flex;justify-content:center;align-items:center;gap:16px;padding:12px 20px;background:#2a2468;color:#fff}footer button{color:#2a2468}
dialog{width:min(560px,calc(100% - 32px));padding:20px;border:0;border-radius:24px;color:inherit;background:#fffbf2}dialog::backdrop{background:rgb(42 36 104/.7)}dialog h2{margin-bottom:12px}dialog textarea{margin-top:12px}#dica{margin-top:8px;font-size:.9375rem;color:#5b5596}`;

// Roda no navegador de quem revisa.
const comportamento = () => {
  const CHAVE = 'respostas-de-luz.revisao';
  const dados = (() => {
    try {
      return JSON.parse(localStorage.getItem(CHAVE)) ?? {};
    } catch {
      return {};
    }
  })();
  const votos = (dados.votos ??= {});
  const fichas = [...document.querySelectorAll('article')];
  const [contagem, janela, nome, recado, copiar] = ['contagem', 'janela', 'nome', 'recado', 'copiar'].map((id) =>
    document.getElementById(id),
  );

  /** 1, 2, 3, 5 vira 1-3, 5. */
  const resumir = (numeros) =>
    numeros
      .reduce((grupos, n) => {
        const ultimo = grupos.at(-1);
        if (ultimo?.at(-1) === n - 1) ultimo.push(n);
        else grupos.push([n]);
        return grupos;
      }, [])
      .map((g) => (g.length > 2 ? `${g[0]}-${g.at(-1)}` : g.join(', ')))
      .join(', ');

  const atualizar = () => {
    let guarda = 'As marcações ficam guardadas neste aparelho. Dá para parar, voltar depois e enviar em partes.';
    try {
      localStorage.setItem(CHAVE, JSON.stringify(dados));
    } catch {
      guarda = 'Este navegador não guarda as marcações. Envie o resultado antes de fechar a página.';
    }
    document.getElementById('guarda').textContent = guarda;
    const com = (voto) => fichas.map((f) => f.dataset.id).filter((id) => votos[id]?.voto === voto).map(Number);
    const faltam = com(undefined);
    const mudar = com('mudar').map((id) => `${id}: ${votos[id].texto?.trim() || 'precisa mudar'}`);
    contagem.textContent = `${com('sim').length} de ${fichas.length} aprovadas`;
    recado.value = [
      `Revisão feita por: ${dados.nome || '(escreva o seu nome)'}`,
      `Aprovadas: ${resumir(com('sim')) || 'nenhuma ainda'}`,
      ...(mudar.length ? ['Para mudar:', ...mudar] : []),
      ...(faltam.length ? [`Faltam: ${resumir(faltam)}`] : []),
    ].join('\n');
    copiar.textContent = 'Copiar';
    document.getElementById('whatsapp').href = `https://wa.me/?text=${encodeURIComponent(recado.value)}`;
  };

  for (const ficha of fichas) {
    const { id, versao } = ficha.dataset;
    if (votos[id]?.versao && votos[id].versao !== versao) delete votos[id].voto;
    const texto = ficha.querySelector('textarea');
    const mostrar = () => (texto.hidden = votos[id]?.voto !== 'mudar');
    for (const opcao of ficha.querySelectorAll('input')) {
      opcao.checked = votos[id]?.voto === opcao.value;
      opcao.addEventListener('change', () => {
        votos[id] = { ...votos[id], voto: opcao.value, versao };
        mostrar();
        atualizar();
      });
    }
    texto.value = votos[id]?.texto ?? '';
    texto.addEventListener('input', () => {
      votos[id].texto = texto.value;
      atualizar();
    });
    mostrar();
  }
  nome.value = dados.nome ?? '';
  nome.addEventListener('input', () => {
    dados.nome = nome.value.trim();
    atualizar();
  });
  document.getElementById('abrir').addEventListener('click', () => janela.showModal());
  document.getElementById('fechar').addEventListener('click', () => janela.close());
  copiar.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(recado.value);
    } catch {
      recado.select();
      document.execCommand('copy');
    }
    copiar.textContent = 'Copiado';
  });
  atualizar();
};

const { perguntas, problemas } = await lerConteudo();
if (problemas.length > 0) console.warn(`Atenção, há textos fora das regras:\n${problemas.join('\n')}`);
const pendentes = perguntas.filter((p) => p.situacao !== 'aprovado');
const fonte = (await readFile(new URL('src/estilo/fontes/baloo-2-latin.woff2', raiz))).toString('base64');

await writeFile(
  DESTINO,
  `<!doctype html>
<html lang="pt-BR">
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Folha de revisão | Respostas de Luz</title>
<style>@font-face{font-family:'Baloo 2';font-weight:400 800;src:url(data:font/woff2;base64,${fonte}) format('woff2')}${estilo}</style>
<header>
  <h1>Respostas <span>de Luz</span></h1>
  <p>Folha de revisão, com ${pendentes.length} perguntas em rascunho. Nenhuma aparece no app antes da sua aprovação.</p>
  <ol>
    <li>O francês já foi comparado, por IA, com o <a href="${LIVRO}" target="_blank" rel="noopener">livro de 1860</a>. Para conferir uma pergunta, toque em “página”, ao lado do francês.</li>
    <li>Leia a tradução: ela precisa dizer o mesmo que o francês, sem ideia a mais.</li>
    <li>Leia a reflexão: ela é do app e precisa respeitar o livro.</li>
  </ol>
  <p id="guarda">Os botões não funcionam aqui. Abra a folha em um navegador, como o Chrome ou o Safari.</p>
</header>
<main>${pendentes.map(ficha).join('')}
</main>
<footer><span id="contagem" role="status"></span><button id="abrir" type="button">Enviar resultado</button></footer>
<dialog id="janela" aria-labelledby="titulo">
  <h2 id="titulo">Resultado da revisão</h2>
  <input id="nome" placeholder="Seu nome" aria-label="Seu nome" aria-describedby="dica" autocomplete="name" />
  <p id="dica">Ele fica registrado com a aprovação e pode ser público. Se preferir, use só o primeiro nome.</p>
  <textarea id="recado" rows="7" readonly aria-label="Recado"></textarea>
  <div class="voto"><a id="whatsapp" target="_blank" rel="noopener">WhatsApp</a><button id="copiar" type="button">Copiar</button><button id="fechar" type="button" style="background:none">Fechar</button></div>
</dialog>
<script>(${comportamento})()</script>
</html>
`,
);
console.log(`Folha com ${pendentes.length} perguntas em conteudo/folha-de-revisao.html`);
