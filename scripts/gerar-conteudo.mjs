// Gera public/data/perguntas.json só com o que está aprovado em conteudo/.
//
//   npm run conteudo                   gera o arquivo
//   npm run conteudo -- --publicar     também exige ao menos uma pergunta aprovada

import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { lerConteudo, paraOApp } from './regras-conteudo.mjs';

const DESTINO = fileURLToPath(new URL('../public/data/perguntas.json', import.meta.url));

const { perguntas, problemas } = await lerConteudo();

if (problemas.length > 0) {
  console.error('Corrija antes de continuar:');
  for (const problema of problemas) console.error(`  ${problema}`);
  process.exit(1);
}

const saida = paraOApp(perguntas);
const aprovadas = saida.perguntas.length;
console.log(`Conteúdo: ${aprovadas} aprovada(s), ${perguntas.length - aprovadas} em rascunho.`);

if (aprovadas === 0 && process.argv.includes('--publicar')) {
  console.error('Nada foi publicado: nenhuma pergunta está com situacao "aprovado" em conteudo/perguntas.');
  process.exit(1);
}

await mkdir(path.dirname(DESTINO), { recursive: true });
await writeFile(DESTINO, `${JSON.stringify(saida, null, 2)}\n`);
