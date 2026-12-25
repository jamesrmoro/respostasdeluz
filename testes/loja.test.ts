import { describe, expect, it } from 'vitest';
import { PACOTE } from '../src/config';

const textos = Object.values(import.meta.glob<string>('../loja/textos.md', { eager: true, query: '?raw', import: 'default' }))[0]!;
const imagens = import.meta.glob<string>('../loja/**/*.png', { eager: true, query: '?inline', import: 'default' });
const ligacao = Object.values(
  import.meta.glob<string>('../public/.well-known/assetlinks.json', { eager: true, query: '?raw', import: 'default' }),
)[0];

const capturas = Object.entries(imagens).filter(([nome]) => nome.includes('/capturas'));

/** O bloco de texto que vem depois de um título. */
const bloco = (titulo: string) => new RegExp(`## ${titulo}\\n\\n\`\`\`text\\n([^]*?)\\n\`\`\``).exec(textos)![1]!;

describe('ficha da Google Play', () => {
  it('os textos cabem nos campos', () => {
    expect(bloco('Nome do app').length).toBeLessThanOrEqual(30);
    expect(bloco('Descrição breve').length).toBeLessThanOrEqual(80);
    expect(bloco('Descrição completa').length).toBeLessThanOrEqual(4000);
    expect(bloco('Novidades da versão').length).toBeLessThanOrEqual(500);
  });

  it('a descrição breve segue o formato pedido', () => {
    expect(bloco('Descrição breve')).not.toMatch(/\.$|[!?]{2}|melhor|nov[oa]|gr[áa]tis|gratuit|baixe|instale/i);
  });

  it('nada tem travessão nem emoji', () => {
    expect(textos).not.toMatch(/[\u2013\u2014]|\p{Extended_Pictographic}/u);
  });

  it('cada imagem tem um texto alternativo de até 140 caracteres', () => {
    const linhas = [...textos.matchAll(/^\| (Destaque|\d) \| (.+) \|$/gm)];
    expect(linhas).toHaveLength(7);
    for (const [, , texto] of linhas) expect(texto!.length).toBeLessThanOrEqual(140);
  });
});

describe('imagens da Google Play', () => {
  /** Lê largura, altura e canais no começo do PNG. */
  const medir = (url: string) => {
    const bytes = Uint8Array.from(atob(url.split(',')[1]!), (c) => c.charCodeAt(0));
    const numeros = new DataView(bytes.buffer);
    return { largura: numeros.getUint32(16), altura: numeros.getUint32(20), transparencia: bytes[25] === 6, kb: bytes.length / 1024 };
  };

  it('ícone em PNG de 32 bits, 512 x 512, com menos de 1.024 KB', () => {
    const icone = medir(imagens['../loja/icone-512.png']!);
    expect(icone).toMatchObject({ largura: 512, altura: 512, transparencia: true });
    expect(icone.kb).toBeLessThan(1024);
  });

  it('destaque em 1024 x 500, sem transparência', () => {
    expect(medir(imagens['../loja/destaque-1024x500.png']!)).toMatchObject({ largura: 1024, altura: 500, transparencia: false });
  });

  it.runIf(capturas.length)('de 4 a 8 capturas em 1080 x 1920, sem transparência', () => {
    expect(capturas.length).toBeGreaterThanOrEqual(4);
    expect(capturas.length).toBeLessThanOrEqual(8);
    for (const [, url] of capturas) expect(medir(url)).toMatchObject({ largura: 1080, altura: 1920, transparencia: false });
  });
});

// Só existe depois do primeiro envio, porque depende da chave de assinatura.
describe.runIf(ligacao)('assetlinks.json', () => {
  it('liga o site ao app certo, com impressões digitais SHA-256', () => {
    const [item] = JSON.parse(ligacao!);
    expect(item.relation).toEqual(['delegate_permission/common.handle_all_urls']);
    expect(item.target).toMatchObject({ namespace: 'android_app', package_name: PACOTE });
    expect(item.target.sha256_cert_fingerprints.length).toBeGreaterThan(0);
    for (const digital of item.target.sha256_cert_fingerprints) expect(digital).toMatch(/^([0-9A-F]{2}:){31}[0-9A-F]{2}$/);
  });
});
