import { describe, expect, it } from 'vitest';
import { conferir, lerConteudo, paraOApp } from '../scripts/regras-conteudo.mjs';

const { perguntas, problemas } = await lerConteudo();
const exemplo = perguntas[0];
const aprovada = {
  ...exemplo,
  situacao: 'aprovado',
  revisadoPor: 'Nome de quem revisou',
  original: { ...exemplo.original, conferido: true },
};

describe('conteudo/', () => {
  it('todas as perguntas seguem as regras', () => {
    expect(problemas).toEqual([]);
    expect(perguntas.length).toBeGreaterThan(0);
  });

  it('a sequência não tem buracos e segue a ordem do livro', () => {
    expect(perguntas.map((p) => p.ordem)).toEqual(perguntas.map((_, i) => i + 1));
    expect(perguntas.map((p) => p.id)).toEqual(perguntas.map((p) => p.id).sort((a, b) => a - b));
  });

  it('rascunho nunca vai para a publicação', () => {
    const publicado = paraOApp([aprovada, { ...exemplo, situacao: 'rascunho', nota: 'rascunho' }]);
    expect(publicado.perguntas).toHaveLength(1);
    expect(JSON.stringify(publicado)).not.toContain('rascunho');
  });

  it('o arquivo publicado tem exatamente os campos combinados', () => {
    expect(Object.keys(paraOApp([aprovada]).perguntas[0]!)).toEqual([
      'id', 'ordem', 'parte', 'capitulo', 'pergunta', 'resposta', 'subitens', 'reflexao', 'ilustracao',
    ]);
  });
});

describe('regras de escrita', () => {
  it('aprovar exige quem revisou e o francês conferido', () => {
    expect(conferir(aprovada)).toEqual([]);
    expect(conferir({ ...aprovada, revisadoPor: '' })).toHaveLength(1);
    expect(conferir({ ...aprovada, original: { conferido: false } })).toHaveLength(1);
    expect(conferir({ ...aprovada, original: { ...aprovada.original, pagina: undefined } })).toHaveLength(1);
  });

  it('reflexão tem de 2 a 4 frases e até 300 caracteres', () => {
    expect(conferir({ ...exemplo, reflexao: 'Uma frase só.' })).toHaveLength(1);
    expect(conferir({ ...exemplo, reflexao: `${'a'.repeat(300)}. Duas.` })).toHaveLength(1);
  });

  it('recusa travessão e emoji', () => {
    expect(conferir({ ...exemplo, resposta: 'Deus \u2014 a causa.' })).toHaveLength(1);
    expect(conferir({ ...exemplo, reflexao: 'Olhe o céu \u{2728}. Respire.' })).toHaveLength(1);
  });
});
