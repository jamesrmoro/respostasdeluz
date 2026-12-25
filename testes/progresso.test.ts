import { describe, expect, it } from 'vitest';
import type { Pergunta } from '../src/dados/perguntas';
import { situacao, virarDia, type Liberada } from '../src/dados/progresso';

const pergunta = (id: number, ordem = id) => ({ id, ordem }) as Pergunta;
const cinco = [1, 2, 3, 4, 5].map((id) => pergunta(id));

/** Abre o app em cada um dos dias, na ordem, e devolve o que foi liberado. */
function abrirEm(dias: string[], perguntas = cinco): Liberada[] {
  return dias.reduce<Liberada[]>((ate, dia) => virarDia(ate, perguntas, dia), []);
}

describe('pergunta do dia', () => {
  it('no primeiro acesso entrega a primeira da sequência', () => {
    expect(abrirEm(['2026-12-25'])).toEqual([{ id: 1, dia: '2026-12-25' }]);
  });

  it('abrir várias vezes no mesmo dia não libera outra', () => {
    expect(abrirEm(['2026-12-25', '2026-12-25', '2026-12-25'])).toHaveLength(1);
  });

  it('cada dia novo libera uma, inclusive na virada do ano', () => {
    expect(abrirEm(['2026-12-30', '2026-12-31', '2027-01-01']).map((l) => l.id)).toEqual([1, 2, 3]);
  });

  it('depois de vários dias sem abrir, libera uma só e continua de onde parou', () => {
    expect(abrirEm(['2026-12-25', '2027-02-10'])).toEqual([
      { id: 1, dia: '2026-12-25' },
      { id: 2, dia: '2027-02-10' },
    ]);
  });

  it('segue o campo ordem, e não o número da pergunta', () => {
    const sequencia = [pergunta(23, 1), pergunta(4, 2)];
    expect(abrirEm(['2026-12-25', '2026-12-26'], sequencia).map((l) => l.id)).toEqual([23, 4]);
  });

  it('relógio que volta não libera outra nem prende a pessoa', () => {
    const adiantado = abrirEm(['2027-06-01']);
    const corrigido = virarDia(adiantado, cinco, '2026-12-25');
    expect(corrigido).toEqual([{ id: 1, dia: '2026-12-25' }]);
    expect(virarDia(corrigido, cinco, '2026-12-26').map((l) => l.id)).toEqual([1, 2]);
  });
});

describe('fim do conteúdo', () => {
  const duas = cinco.slice(0, 2);

  it('no dia da última pergunta ela aparece normalmente', () => {
    const s = situacao(abrirEm(['2026-12-25', '2026-12-26'], duas), duas, '2026-12-26');
    expect(s.deHoje?.id).toBe(2);
    expect(s.temProxima).toBe(false);
  });

  it('no dia seguinte não há pergunta nova e o que foi lido continua disponível', () => {
    const liberadas = abrirEm(['2026-12-25', '2026-12-26', '2026-12-27'], duas);
    const s = situacao(liberadas, duas, '2026-12-27');
    expect(s.deHoje).toBeNull();
    expect(s.recebidas.map((p) => p.id)).toEqual([1, 2]);
  });

  it('quando sai um lote novo, a sequência continua no mesmo dia', () => {
    const liberadas = abrirEm(['2026-12-25', '2026-12-26', '2026-12-27'], duas);
    const s = situacao(virarDia(liberadas, cinco, '2026-12-27'), cinco, '2026-12-27');
    expect(s.deHoje?.id).toBe(3);
  });

  it('sem nada publicado, não quebra e não marca nada', () => {
    expect(abrirEm(['2026-12-25'], [])).toEqual([]);
    expect(situacao([], [], '2026-12-25')).toEqual({ deHoje: null, recebidas: [], temProxima: false });
  });
});

describe('mudanças no conteúdo publicado', () => {
  it('pergunta de hoje retirada do ar dá lugar à próxima', () => {
    const semA1 = cinco.slice(1);
    const s = situacao(virarDia(abrirEm(['2026-12-25']), semA1, '2026-12-25'), semA1, '2026-12-25');
    expect(s.deHoje?.id).toBe(2);
    expect(s.recebidas.map((p) => p.id)).toEqual([2]);
  });

  it('pergunta nova encaixada no começo não repete as já lidas', () => {
    const comNova = [pergunta(9, 0), ...cinco];
    const liberadas = virarDia(abrirEm(['2026-12-25', '2026-12-26']), comNova, '2026-12-27');
    expect(liberadas.map((l) => l.id)).toEqual([1, 2, 9]);
  });
});
