// Endereços dentro do app: #/hoje, #/pergunta/4, #/caminho, #/sobre...

export const ABAS = ['hoje', 'caminho', 'favoritas', 'outros-apps'] as const;
export type Aba = (typeof ABAS)[number];
export type Rota = { tela: Aba | 'sobre' } | { tela: 'pergunta'; id: number };

export function lerRota(endereco: string): Rota {
  const [tela = '', id = ''] = endereco.replace(/^#\/?/, '').split('/');
  if (tela === 'pergunta' && /^\d+$/.test(id)) return { tela, id: Number(id) };
  if (tela === 'sobre' || (ABAS as readonly string[]).includes(tela)) return { tela } as Rota;
  return { tela: 'hoje' };
}

/**
 * Hoje é a base do app e as outras telas ficam um passo acima dela. Assim, o botão
 * Voltar do Android leva de qualquer tela para Hoje e, de Hoje, sai do app.
 */
export function ligarRotas(desenhar: () => void): void {
  history.scrollRestoration = 'manual';
  window.addEventListener('popstate', desenhar);

  document.addEventListener('click', (evento) => {
    const link = (evento.target as Element).closest<HTMLAnchorElement>('a[href^="#/"]');
    if (!link || evento.ctrlKey || evento.metaKey || evento.shiftKey) return;
    evento.preventDefault();

    const atual = lerRota(location.hash);
    const nova = lerRota(link.hash);
    if (JSON.stringify(nova) === JSON.stringify(atual)) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (nova.tela === 'hoje' && history.state?.acimaDeHoje) {
      history.back();
    } else {
      if (atual.tela === 'hoje') history.pushState({ acimaDeHoje: true }, '', link.hash);
      else history.replaceState(history.state, '', link.hash);
      desenhar();
    }
  });
}
