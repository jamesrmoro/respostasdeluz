// Leitura de public/data/perguntas.json.

export interface Subitem {
  letra: string;
  pergunta: string;
  resposta: string;
}

export interface Pergunta {
  /** Número da pergunta em O Livro dos Espíritos. */
  id: number;
  /** Posição na sequência do app. */
  ordem: number;
  parte: number;
  capitulo: number;
  pergunta: string;
  resposta: string;
  subitens: Subitem[];
  reflexao: string;
  ilustracao: string;
  /** Só aparece no npm run dev. O arquivo publicado não tem rascunhos. */
  rascunho?: boolean;
}

export async function carregarPerguntas(): Promise<Pergunta[]> {
  const resposta = await fetch(`${import.meta.env.BASE_URL}data/perguntas.json`);
  if (!resposta.ok) throw new Error(`perguntas.json respondeu ${resposta.status}`);
  const { perguntas } = (await resposta.json()) as { perguntas: Pergunta[] };
  return perguntas.sort((a, b) => a.ordem - b.ordem);
}
