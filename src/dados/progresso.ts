// A regra da pergunta do dia:
// 1. No primeiro acesso, a pessoa recebe a primeira pergunta da sequência.
// 2. A cada novo dia do calendário, no horário do aparelho, libera a próxima.
// 3. Depois de dias sem abrir, continua de onde parou, com uma única pergunta nova.
// 4. O que foi liberado continua disponível.
// 5. Quando o conteúdo acaba, espera novas perguntas sem perder nada.

import { guardar, ler } from './armazenamento';
import type { Pergunta } from './perguntas';

/** Uma pergunta que a pessoa já recebeu e o dia em que ela chegou. */
export interface Liberada {
  id: number;
  dia: string;
}

export interface Situacao {
  /** A pergunta de hoje. Fica null quando o conteúdo publicado acabou. */
  deHoje: Pergunta | null;
  /** Tudo o que a pessoa já recebeu, da primeira à mais recente. */
  recebidas: Pergunta[];
  /** Se há pergunta nova para amanhã. */
  temProxima: boolean;
}

function proxima(liberadas: Liberada[], perguntas: Pergunta[]): Pergunta | undefined {
  const ids = new Set(liberadas.map((l) => l.id));
  return perguntas.find((p) => !ids.has(p.id));
}

/** Aplica a virada do dia. Devolve a mesma lista quando nada muda. */
export function virarDia(liberadas: Liberada[], perguntas: Pergunta[], hoje: string): Liberada[] {
  const ultima = liberadas.at(-1);

  // O relógio voltou (fuso ou acerto manual): não libera outra, mas passa a contar
  // de hoje. Assim ninguém fica preso esperando uma data que estava errada.
  if (ultima && ultima.dia > hoje) return [...liberadas.slice(0, -1), { ...ultima, dia: hoje }];

  // Hoje já chegou uma. Só libera outra se aquela tiver saído do ar.
  if (ultima?.dia === hoje && perguntas.some((p) => p.id === ultima.id)) return liberadas;

  const nova = proxima(liberadas, perguntas);
  return nova ? [...liberadas, { id: nova.id, dia: hoje }] : liberadas;
}

/** O que a tela Hoje precisa saber, depois da virada do dia. */
export function situacao(liberadas: Liberada[], perguntas: Pergunta[], hoje: string): Situacao {
  const porId = new Map(perguntas.map((p) => [p.id, p]));
  const ultima = liberadas.at(-1);
  return {
    deHoje: (ultima?.dia === hoje && porId.get(ultima.id)) || null,
    recebidas: liberadas.flatMap((l) => porId.get(l.id) ?? []),
    temProxima: proxima(liberadas, perguntas) !== undefined,
  };
}

function lerLiberadas(): Liberada[] {
  const dados = ler('liberadas');
  if (!Array.isArray(dados)) return [];
  return dados.filter((l) => Number.isInteger(l?.id) && typeof l?.dia === 'string');
}

/** Abre o dia no aparelho: libera a pergunta nova, se for o caso, e guarda. */
export function abrirDia(perguntas: Pergunta[], hoje: string): Situacao {
  const antes = lerLiberadas();
  const depois = virarDia(antes, perguntas, hoje);
  if (depois !== antes) guardar('liberadas', depois);
  return situacao(depois, perguntas, hoje);
}
