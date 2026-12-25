import { guardar, ler } from './armazenamento';

export const TAMANHOS = [
  { nome: 'normal', escala: 1 },
  { nome: 'grande', escala: 1.2 },
  { nome: 'maior', escala: 1.4 },
  { nome: 'máxima', escala: 1.6 },
] as const;

export function lerLetra(): number {
  const nivel = ler('letra');
  return typeof nivel === 'number' && nivel in TAMANHOS ? nivel : 0;
}

/** Aplica o tamanho guardado ao texto de leitura. */
export function aplicarLetra(nivel = lerLetra()): void {
  document.documentElement.style.setProperty('--letra', String(TAMANHOS[nivel]?.escala ?? 1));
}

/** Passa para o próximo tamanho e, depois do último, volta ao normal. */
export function proximaLetra(): number {
  const nivel = (lerLetra() + 1) % TAMANHOS.length;
  guardar('letra', nivel);
  aplicarLetra(nivel);
  return nivel;
}
