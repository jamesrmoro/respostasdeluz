import { afterEach, describe, expect, it, vi } from 'vitest';
import { diaLocal, porExtenso } from '../src/dados/dia';

afterEach(() => vi.unstubAllEnvs());

describe('dia do aparelho', () => {
  it('às 22h30 em São Paulo ainda é o mesmo dia, embora em UTC já seja o seguinte', () => {
    vi.stubEnv('TZ', 'America/Sao_Paulo');
    expect(diaLocal(new Date('2026-12-26T01:30:00Z'))).toBe('2026-12-25');
    expect(diaLocal(new Date('2026-12-26T03:00:00Z'))).toBe('2026-12-26');
  });

  it('escreve a data por extenso, sem "-feira"', () => {
    expect(porExtenso('2026-12-25')).toBe('Sexta, 25 de dezembro');
    expect(porExtenso('2026-12-26')).toBe('Sábado, 26 de dezembro');
    expect(porExtenso('2027-03-01')).toBe('Segunda, 1º de março');
    expect(porExtenso('2027-03-21')).toBe('Domingo, 21 de março');
  });
});
