// Quebra de texto para o desenho da imagem, já que o canvas não quebra linhas sozinho.

type Medir = (texto: string) => number;

/** Mostra que a resposta continua. O espaço fixo impede que fique sozinho em uma linha. */
const CONTINUA = '\u00a0(...)';

/** Divide o texto em linhas que cabem na largura. */
export function quebrar(texto: string, largura: number, medir: Medir): string[] {
  const linhas: string[] = [];
  let linha = '';
  for (const palavra of texto.split(/[ \n]+/).filter(Boolean)) {
    const maior = linha ? `${linha} ${palavra}` : palavra;
    if (linha && medir(maior) > largura) {
      linhas.push(linha);
      linha = palavra;
    } else {
      linha = maior;
    }
  }
  return linha ? [...linhas, linha] : linhas;
}

/** Como quebrar, mas com linhas de tamanho parecido, sem deixar uma palavra sozinha no fim. */
export function equilibrar(texto: string, largura: number, medir: Medir): string[] {
  let melhor = quebrar(texto, largura, medir);
  for (let menor = largura * 0.96; menor > largura * 0.4; menor -= largura * 0.04) {
    const linhas = quebrar(texto, menor, medir);
    if (linhas.length > melhor.length || linhas.some((l) => medir(l) > largura)) break;
    melhor = linhas;
  }
  return melhor;
}

/**
 * Encurta uma resposta longa no fim de uma frase, para nunca cortar uma ideia ao meio.
 * Devolve o maior começo que serve, ou a primeira frase quando nem ela serve.
 */
export function encurtar(texto: string, serve: (texto: string) => boolean): string {
  const frases = texto.match(/[^.!?]+[.!?]+["”»)]*\s*|[^.!?]+$/g) ?? [texto];
  for (let n = frases.length - 1; n > 1; n--) {
    const comeco = frases.slice(0, n).join('').trim() + CONTINUA;
    if (serve(comeco)) return comeco;
  }
  return frases.length > 1 ? frases[0]!.trim() + CONTINUA : texto;
}
