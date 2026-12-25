import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { defineConfig, type Plugin } from 'vite';
import { PASTA, lerConteudo, paraOApp } from './scripts/regras-conteudo.mjs';

/**
 * No npm run dev, /data/perguntas.json sai direto de conteudo/, com os rascunhos
 * marcados. No build vale o arquivo de public/data/, que só tem as aprovadas.
 */
function rascunhosNoDev(): Plugin {
  return {
    name: 'rascunhos-no-dev',
    apply: 'serve',
    configureServer(server) {
      server.watcher.add(PASTA);
      server.watcher.on('all', (_evento, arquivo) => {
        if (arquivo.startsWith(PASTA)) server.ws.send({ type: 'full-reload' });
      });

      server.middlewares.use('/data/perguntas.json', async (_pedido, resposta, seguir) => {
        try {
          const { perguntas, problemas } = await lerConteudo();
          for (const problema of problemas) server.config.logger.warn(`[conteudo] ${problema}`);
          resposta.setHeader('Content-Type', 'application/json; charset=utf-8');
          resposta.setHeader('Cache-Control', 'no-store');
          resposta.end(JSON.stringify(paraOApp(perguntas, { comRascunhos: true })));
        } catch (erro) {
          seguir(erro);
        }
      });
    },
  };
}

/**
 * No build, gera o sw.js com a lista dos arquivos do app. A versão sai do conteúdo deles:
 * só muda, e só faz o aparelho baixar tudo de novo, quando algum arquivo muda.
 */
function usoSemInternet(): Plugin {
  const publicos = ['icons/icone.svg', 'manifest.webmanifest'];
  return {
    name: 'uso-sem-internet',
    apply: 'build',
    generateBundle: {
      order: 'post',
      async handler(_opcoes, pacote) {
        const conteudos = new Map<string, string | Uint8Array>();
        for (const [nome, item] of Object.entries(pacote)) {
          conteudos.set(nome, item.type === 'chunk' ? item.code : item.source);
        }
        for (const nome of publicos) conteudos.set(nome, await readFile(`public/${nome}`));
        if (!conteudos.has('index.html')) this.error('O index.html não entrou na lista do sw.js');

        const modelo = await readFile('src/sw.js', 'utf8');
        const versao = createHash('sha256').update(modelo);
        for (const nome of [...conteudos.keys()].sort()) versao.update(nome).update(conteudos.get(nome)!);
        const caminhos = [...conteudos.keys()].map((nome) => `/${nome.replace(/index\.html$/, '')}`);
        const codigo = modelo
          .replace('__VERSAO__', versao.digest('hex').slice(0, 12))
          .replace("['__ARQUIVOS__']", JSON.stringify(caminhos.sort()));
        if (codigo.includes('__')) this.error('O src/sw.js mudou e a lista de arquivos não foi preenchida');
        this.emitFile({ type: 'asset', fileName: 'sw.js', source: codigo });
      },
    },
  };
}

export default defineConfig({
  plugins: [rascunhosNoDev(), usoSemInternet()],
  build: {
    modulePreload: { polyfill: false },
    rolldownOptions: {
      input: { app: 'index.html', privacidade: 'privacidade/index.html' },
    },
  },
});
