const esperar = (ms: number) => new Promise<void>((pronto) => setTimeout(pronto, ms));

/**
 * Fecha a abertura quando o sol termina de nascer, ou antes, com um toque.
 * Com "reduzir animações" ligado no aparelho, ela fica parada por um instante. Quem volta
 * de outra página, como a de privacidade, não vê a abertura de novo.
 */
export async function fecharAbertura(): Promise<void> {
  const abertura = document.querySelector<HTMLElement>('#abertura');
  if (!abertura) return;

  const [entrada] = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[];
  if (entrada?.type === 'back_forward') {
    document.documentElement.classList.add('pronto');
    return abertura.remove();
  }

  const toque = new Promise<void>((pronto) => abertura.addEventListener('click', () => pronto(), { once: true }));
  const animacoes = Promise.allSettled(abertura.getAnimations({ subtree: true }).map((a) => a.finished));
  await Promise.race([toque, animacoes.then(() => esperar(700))]);

  document.documentElement.classList.add('pronto');
  abertura.classList.add('saindo');
  await esperar(400);
  abertura.remove();
}
