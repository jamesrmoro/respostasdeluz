import type { Situacao } from '../dados/progresso';
import { voltarParaHoje } from './ceu';
import { telaLeitura } from './leitura';

/** Uma pergunta já recebida. Devolve null se a pessoa ainda não a recebeu. */
export function telaPergunta(id: number, { deHoje, recebidas }: Situacao): Node[] | null {
  const posicao = recebidas.findIndex((p) => p.id === id);
  const pergunta = recebidas[posicao];
  if (!pergunta || pergunta === deHoje) return null;

  const anterior = recebidas[posicao - 1];
  const proxima = recebidas[posicao + 1];
  return telaLeitura({
    pergunta,
    inicio: voltarParaHoje(),
    anterior: anterior && `#/pergunta/${anterior.id}`,
    proxima: proxima && (proxima === deHoje ? '#/hoje' : `#/pergunta/${proxima.id}`),
  });
}
