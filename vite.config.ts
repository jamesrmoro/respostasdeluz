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

export default defineConfig({
  plugins: [rascunhosNoDev()],
  build: {
    modulePreload: { polyfill: false },
    rolldownOptions: {
      input: { app: 'index.html', privacidade: 'privacidade/index.html' },
    },
  },
});
