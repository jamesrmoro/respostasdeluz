// As partes e os capítulos de O Livro dos Espíritos, com os nomes traduzidos do francês.

import type { Pergunta } from './perguntas';

export const PARTES = [
  {
    nome: 'As causas primeiras',
    capitulos: ['Deus', 'Elementos gerais do universo', 'Criação', 'Princípio vital'],
  },
  {
    nome: 'O mundo dos Espíritos',
    capitulos: [
      'Os Espíritos',
      'Encarnação dos Espíritos',
      'Volta da vida corporal à vida espiritual',
      'Pluralidade das existências',
      'Considerações sobre a pluralidade das existências',
      'Vida espírita',
      'Volta à vida corporal',
      'Emancipação da alma',
      'Intervenção dos Espíritos no mundo corporal',
      'Ocupações e missões dos Espíritos',
      'Os três reinos',
    ],
  },
  {
    nome: 'As leis morais',
    capitulos: [
      'Lei divina ou natural',
      'Lei de adoração',
      'Lei do trabalho',
      'Lei de reprodução',
      'Lei de conservação',
      'Lei de destruição',
      'Lei de sociedade',
      'Lei do progresso',
      'Lei de igualdade',
      'Lei de liberdade',
      'Lei de justiça, amor e caridade',
      'Perfeição moral',
    ],
  },
  {
    nome: 'Esperanças e consolações',
    capitulos: ['Penas e alegrias terrenas', 'Penas e alegrias futuras'],
  },
] as const;

export interface Capitulo {
  numero: number;
  nome: string;
  perguntas: Pergunta[];
}

export interface Parte {
  numero: number;
  nome: string;
  /** Só os capítulos que já têm pergunta recebida. */
  capitulos: Capitulo[];
}

/** Distribui as perguntas recebidas pelas quatro partes do livro, na ordem em que chegaram. */
export function porParte(recebidas: Pergunta[]): Parte[] {
  return PARTES.map(({ nome, capitulos }, i) => {
    const daParte = recebidas.filter((p) => p.parte === i + 1);
    const numeros = [...new Set(daParte.map((p) => p.capitulo))].sort((a, b) => a - b);
    return {
      numero: i + 1,
      nome,
      capitulos: numeros.map((numero) => ({
        numero,
        nome: capitulos[numero - 1] ?? `Capítulo ${numero}`,
        perguntas: daParte.filter((p) => p.capitulo === numero),
      })),
    };
  });
}
