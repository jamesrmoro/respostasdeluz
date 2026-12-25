import { fecharAbertura } from './abertura';
import { hoje } from './dados/dia';
import { aplicarLetra } from './dados/letra';
import { carregarPerguntas, type Pergunta } from './dados/perguntas';
import { abrirDia } from './dados/progresso';
import { desenharMenu, NOMES } from './menu';
import { lerRota, ligarRotas, type Passo, type Rota } from './rotas';
import { telaCaminho } from './telas/caminho';
import { telaErro } from './telas/erro';
import { telaFavoritas } from './telas/favoritas';
import { telaHoje } from './telas/hoje';
import { telaOutrosApps } from './telas/outros-apps';
import { telaPergunta } from './telas/pergunta';
import { telaSobre } from './telas/sobre';

const tela = document.querySelector<HTMLElement>('#tela')!;

let perguntas: Pergunta[] | null = null;
let diaNaTela = '';

function montar(rota: Rota): Node[] {
  if (!perguntas) return telaErro(() => void carregar().then(desenhar));

  diaNaTela = hoje();
  const situacao = abrirDia(perguntas, diaNaTela);

  switch (rota.tela) {
    case 'hoje':
      return telaHoje(situacao);
    case 'pergunta':
      return telaPergunta(rota.id, situacao) ?? telaHoje(situacao);
    case 'caminho':
      return telaCaminho(situacao);
    case 'favoritas':
      return telaFavoritas(situacao);
    case 'outros-apps':
      return telaOutrosApps();
    case 'sobre':
      return telaSobre();
  }
}

function tituloDaPagina(rota: Rota): string {
  if (rota.tela === 'hoje') return 'Respostas de Luz';
  if (rota.tela === 'pergunta') return `Pergunta ${rota.id} | Respostas de Luz`;
  return `${rota.tela === 'sobre' ? 'Sobre' : NOMES[rota.tela]} | Respostas de Luz`;
}

function desenhar(): void {
  const rota = lerRota(location.hash);
  tela.replaceChildren(...montar(rota));
  desenharMenu(rota.tela);
  document.title = tituloDaPagina(rota);
  window.scrollTo(0, 0);
}

/**
 * Ao trocar de tela, o leitor de tela continua a partir do título novo. Ao voltar para
 * uma lista, a pessoa encontra a mesma rolagem e o link que tinha tocado.
 */
function trocarDeTela(volta?: Passo): void {
  desenhar();
  const link = volta?.foco && tela.querySelector<HTMLElement>(`.pagina a[href="${volta.foco}"]`);
  (link || tela.querySelector('h1'))?.focus({ preventScroll: true });
  if (volta?.rolagem) window.scrollTo(0, volta.rolagem);
}

async function carregar(): Promise<void> {
  try {
    perguntas = await carregarPerguntas();
  } catch (erro) {
    // Sem internet, segue com as que já estavam na memória.
    console.error(erro);
  }
}

function guardarParaUsarSemInternet(): void {
  navigator.serviceWorker?.register('/sw.js').catch(console.error);
  // Instalado, pede ao navegador que não apague as favoritas quando faltar espaço.
  if (matchMedia('(display-mode: standalone)').matches) void navigator.storage?.persist();
}

// O app pode ficar aberto de um dia para o outro. Ao voltar para ele, vira o dia.
document.addEventListener('visibilitychange', async () => {
  if (document.visibilityState !== 'visible' || hoje() === diaNaTela) return;
  await carregar();
  if (lerRota(location.hash).tela === 'hoje') desenhar();
});

aplicarLetra();
ligarRotas(trocarDeTela);
await carregar();
desenhar();
await fecharAbertura();
if (import.meta.env.PROD) guardarParaUsarSemInternet();
