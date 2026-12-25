import { describe, expect, it } from 'vitest';

// Regras do briefing para tudo o que aparece na tela.
const fontes = import.meta.glob(['../src/**/*.{ts,css}', '../index.html', '../privacidade/index.html', '../public/**/*.{json,webmanifest}'], {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>;

describe('textos da interface', () => {
  it('não têm travessão nem emoji', () => {
    expect(Object.keys(fontes).length).toBeGreaterThan(15);
    const comProblema = Object.entries(fontes)
      .filter(([, texto]) => /[\u2013\u2014]|\p{Extended_Pictographic}/u.test(texto))
      .map(([arquivo]) => arquivo);
    expect(comProblema).toEqual([]);
  });

  it('toda ilustração usada em conteudo/ existe', async () => {
    const { lerConteudo } = await import('../scripts/regras-conteudo.mjs');
    const { perguntas } = await lerConteudo();
    const cenas = fontes['../src/estilo/ilustracoes.ts']!;
    for (const p of perguntas) expect(cenas).toContain(`'${p.ilustracao}':`);
  });
});
