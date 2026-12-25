let relogio: ReturnType<typeof setTimeout> | undefined;

/** Mostra um recado curto por alguns segundos, sem interromper a leitura. */
export function avisar(texto: string): void {
  const caixa = document.querySelector('#aviso')!;
  caixa.textContent = texto;
  clearTimeout(relogio);
  relogio = setTimeout(() => (caixa.textContent = ''), 2600);
}
