import { describe, expect, it } from 'vitest';
import { PARTES, porParte } from '../src/dados/livro';
import type { Pergunta } from '../src/dados/perguntas';

const pergunta = (id: number, parte: number, capitulo: number) => ({ id, parte, capitulo }) as Pergunta;

describe('Caminho', () => {
  it('mostra sempre as quatro partes, mesmo sem perguntas', () => {
    const partes = porParte([]);
    expect(partes.map((p) => p.numero)).toEqual([1, 2, 3, 4]);
    expect(partes.every((p) => p.capitulos.length === 0)).toBe(true);
  });

  it('separa por capítulo e mantém a ordem em que as perguntas chegaram', () => {
    const [primeira, segunda] = porParte([pergunta(23, 1, 2), pergunta(4, 1, 1), pergunta(1, 1, 1), pergunta(76, 2, 1)]);
    expect(primeira!.capitulos.map((c) => [c.nome, c.perguntas.map((p) => p.id)])).toEqual([
      ['Deus', [4, 1]],
      ['Elementos gerais do universo', [23]],
    ]);
    expect(segunda!.capitulos[0]!.nome).toBe('Os Espíritos');
  });

  it('o livro tem 4, 11, 12 e 2 capítulos', () => {
    expect(PARTES.map((p) => p.capitulos.length)).toEqual([4, 11, 12, 2]);
  });
});
