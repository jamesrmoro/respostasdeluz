import { fecharAbertura } from './abertura';
import { hoje } from './dados/dia';
import { aplicarLetra } from './dados/letra';
import { carregarPerguntas, type Pergunta } from './dados/perguntas';
import { abrirDia } from './dados/progresso';
import { desenharMenu, NOMES } from './menu';
import { lerRota, ligarRotas, type Rota } from './rotas';
import { telaEmBreve } from './telas/em-breve';
import { telaErro } from './telas/erro';
import { telaHoje } from './telas/hoje';
import { telaPergunta } from './telas/pergunta';

const tela = document.querySelector<HTMLElement>('#tela')!;

let perguntas: Pergunta[] | null = null;
let diaNaTela = '';

function montar(rota: Rota): Node[] {
  if (!perguntas) return telaErro(() => void carregar().then(desenhar));

  diaNaTela = hoje();
  const situacao = abrirDia(perguntas, diaNaTela);

  if (rota.tela === 'hoje') return telaHoje(situacao);
  if (rota.tela === 'pergunta') return telaPergunta(rota.id, situacao) ?? telaHoje(situacao);
  return telaEmBreve(rota.tela);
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

/** Ao trocar de tela, o leitor de tela continua a partir do título novo. */
function trocarDeTela(): void {
  desenhar();
  tela.querySelector('h1')?.focus({ preventScroll: true });
}

async function carregar(): Promise<void> {
  try {
    perguntas = await carregarPerguntas();
  } catch (erro) {
    // Sem internet, segue com as que já estavam na memória.
    console.error(erro);
  }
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
