// Registra a aprovação de quem revisou os textos.
//
//   npm run aprovar -- "Nome de quem revisou" 1, 2, 4-9     aprova a 1, a 2 e da 4 à 9
//   npm run aprovar -- --desfazer 4                         devolve a 4 para rascunho

import { writeFile } from 'node:fs/promises';
import path from 'node:path';
import { conferir, lerConteudo, PASTA } from './regras-conteudo.mjs';

const [quem = '', ...resto] = process.argv.slice(2);
const pedidos = resto.join(' ').split(/[\s,]+/).filter(Boolean);
const desfazer = quem === '--desfazer';
const nome = quem.trim();

function parar(aviso) {
  console.error(aviso);
  process.exit(1);
}

if (pedidos.length === 0 || nome === '' || /^\d/.test(nome)) {
  parar('Escreva o nome de quem revisou e os números. Exemplo: npm run aprovar -- "Nome Sobrenome" 1 2 4-9');
}

const { perguntas, arquivos } = await lerConteudo();
const escolhidas = new Set();
for (const pedido of pedidos) {
  const [, de, ate = de] = /^(\d+)(?:-(\d+))?$/.exec(pedido) ?? parar(`Não entendi "${pedido}". Use números, como 4 ou 4-9.`);
  const achadas = perguntas.filter((p) => p.id >= Number(de) && p.id <= Number(ate));
  if (achadas.length === 0) parar(`A pergunta ${pedido} não está em conteudo/perguntas.`);
  for (const p of achadas) escolhidas.add(p);
}

const mudadas = [...escolhidas].map((p) => ({
  ...p,
  situacao: desfazer ? 'rascunho' : 'aprovado',
  revisadoPor: desfazer ? '' : nome,
  original: { ...p.original, conferido: !desfazer },
}));
const problemas = mudadas.flatMap((p) => conferir(p).map((aviso) => `  ${p.id}: ${aviso}`));
if (problemas.length > 0) parar(`Nada foi mudado. Corrija antes:\n${problemas.join('\n')}`);

for (const p of mudadas) await writeFile(path.join(PASTA, arquivos.get(p.id)), `${JSON.stringify(p, null, 2)}\n`);

const lista = mudadas.map((p) => p.id).join(', ');
if (desfazer) {
  console.log(`De volta para rascunho: ${lista}.`);
} else {
  console.log(`Aprovadas por ${nome}: ${lista}.`);
  console.log('Fica registrado que o francês foi comparado com a edição antiga e que a tradução e a reflexão foram lidas.');
}
