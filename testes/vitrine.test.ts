import { describe, expect, it } from 'vitest';
import { CONTATO, PACOTE } from '../src/config';
import { lerVitrine } from '../src/dados/vitrine';

const arquivos = import.meta.glob(['../firebase.json', '../public/**/*.{json,webmanifest}'], {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>;
const lerJson = (arquivo: string) => JSON.parse(arquivos[`../${arquivo}`]!);
const icones = Object.keys(import.meta.glob('../public/vitrine/icones/*'));

const app = (mudancas: Record<string, unknown> = {}) => ({
  pacote: 'br.com.exemplo.app',
  nome: 'App de exemplo',
  icone: 'https://exemplo.test/icones/app.webp',
  link: 'https://play.google.com/store/apps/details?id=br.com.exemplo.app',
  ordem: 1,
  ativo: true,
  ...mudancas,
});
const nomes = (...apps: unknown[]) => lerVitrine({ versao: 1, apps })?.apps.map((a) => a.nome);

describe('apps.json', () => {
  it('esconde o próprio app e os inativos', () => {
    expect(nomes(app(), app({ pacote: PACOTE, nome: 'Este' }), app({ pacote: 'b', nome: 'Pausado', ativo: false }))).toEqual([
      'App de exemplo',
    ]);
    expect(nomes(app({ ativo: 'true' }))).toEqual([]);
  });

  it('segue a ordem definida e não repete app', () => {
    expect(nomes(app({ pacote: 'c', nome: 'C', ordem: 3 }), app({ pacote: 'a', nome: 'A', ordem: 1 }), app({ pacote: 'a', nome: 'De novo', ordem: 2 }))).toEqual(['A', 'C']);
  });

  it('aceita somente links https', () => {
    expect(nomes(app({ link: 'http://exemplo.test' }), app({ link: 'javascript:alert(1)' }), app({ link: 'intent://x' }), app({ link: '' }))).toEqual([]);
    expect(lerVitrine({ apps: [app({ icone: 'javascript:alert(1)' })] })!.apps[0]!.icone).toBe('');
  });

  it('não quebra com arquivo malformado', () => {
    for (const ruim of [null, undefined, 'texto', 42, [], {}, { apps: 'nada' }]) expect(lerVitrine(ruim)).toBeNull();
    expect(nomes(null, 7, 'x', {}, app({ nome: 42 }), app({ nome: '   ' }))).toEqual([]);
  });
});

describe('contato', () => {
  const contato = (dados: unknown) => lerVitrine({ apps: [], contato: dados })!.contato;

  it('aceita e-mail, WhatsApp ou os dois', () => {
    expect(contato({ email: 'a@b.com', whatsapp: '' })).toEqual({ email: 'a@b.com', whatsapp: '' });
    expect(contato({ email: '', whatsapp: '+55 (11) 90000-0000' })).toEqual({ email: '', whatsapp: '5511900000000' });
  });

  it('sem nenhum válido, usa o que vem no app', () => {
    for (const ruim of [undefined, {}, { email: 'sem arroba', whatsapp: '123' }, { email: 'a@b.com?bcc=x@y.com' }]) {
      expect(contato(ruim)).toEqual(CONTATO);
    }
  });
});

describe('arquivos publicados', () => {
  it('public/vitrine/apps.json está certo: todo app ativo aparece e tem ícone', () => {
    const dados = lerJson('public/vitrine/apps.json');
    const ativos = dados.apps.filter((a: { ativo: boolean; pacote: string }) => a.ativo && a.pacote !== PACOTE);
    const vitrine = lerVitrine(dados)!;
    expect(vitrine.apps).toHaveLength(ativos.length);
    for (const { nome, icone } of vitrine.apps) {
      const existe = icones.includes(`../public/vitrine/icones/${icone.split('/vitrine/icones/')[1]}`);
      expect(existe, `ícone de ${nome} em public/vitrine/icones/`).toBe(true);
    }
  });

  it('o Package ID é o mesmo no app e no manifest', () => {
    expect(lerJson('public/manifest.webmanifest').related_applications).toEqual([{ platform: 'play', id: PACOTE }]);
  });

  it('a hospedagem libera o apps.json para os outros apps, com cache de 5 minutos', () => {
    const regra = lerJson('firebase.json').hosting.headers.find((h: { source: string }) => h.source === '/vitrine/**');
    expect(regra.headers).toEqual([
      { key: 'Access-Control-Allow-Origin', value: '*' },
      { key: 'Cache-Control', value: 'public, max-age=300' },
    ]);
  });
});
