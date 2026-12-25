import { describe, expect, it } from 'vitest';
import { encurtar, equilibrar, quebrar } from '../src/linhas';

const medir = (texto: string) => texto.length;

describe('texto da imagem', () => {
  it('quebra sem perder nem partir palavra', () => {
    const texto = 'Deus é a inteligência suprema, causa primeira de todas as coisas.';
    const linhas = quebrar(texto, 24, medir);
    expect(linhas.every((l) => l.length <= 24)).toBe(true);
    expect(linhas.join(' ')).toBe(texto);
    expect(quebrar('', 24, medir)).toEqual([]);
  });

  it('equilibra as linhas sem criar outra e sem passar da largura', () => {
    const texto = 'Deus é a inteligência suprema, causa primeira de todas as coisas.';
    expect(quebrar(texto, 30, medir).at(-1)).toBe('coisas.');
    const linhas = equilibrar(texto, 30, medir);
    expect(linhas).toHaveLength(3);
    expect(linhas.at(-1)!.length).toBeGreaterThan(12);
    expect(linhas.every((l) => l.length <= 30)).toBe(true);
  });

  it('encurta só no fim de uma frase', () => {
    const texto = 'Primeira frase. Segunda frase! Terceira frase? Quarta.';
    expect(encurtar(texto, (t) => t.length <= 40)).toBe('Primeira frase. Segunda frase!\u00a0(...)');
    expect(encurtar(texto, () => false)).toBe('Primeira frase.\u00a0(...)');
    expect(encurtar('Uma frase só', () => false)).toBe('Uma frase só');
  });
});
