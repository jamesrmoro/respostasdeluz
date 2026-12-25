// Endereços dentro do app: #/hoje, #/pergunta/4, #/caminho, #/sobre...

export const ABAS = ['hoje', 'caminho', 'favoritas', 'outros-apps'] as const;
export type Aba = (typeof ABAS)[number];
export type Rota = { tela: Aba | 'sobre' } | { tela: 'pergunta'; id: number };

/** O que cada passo do histórico guarda. */
export interface Passo {
  /** Quantos passos acima de Hoje, que é a base do app. */
  nivel: number;
  /** A tela que abriu esta. É para onde o link do topo volta. */
  origem?: Rota['tela'];
  /** Altura da rolagem e link tocado, para voltar ao mesmo ponto da lista. */
  rolagem?: number;
  foco?: string;
}

export function lerRota(endereco: string): Rota {
  const [tela = '', id = ''] = endereco.replace(/^#\/?/, '').split('/');
  if (tela === 'pergunta' && /^\d+$/.test(id)) return { tela, id: Number(id) };
  if (tela === 'sobre' || (ABAS as readonly string[]).includes(tela)) return { tela } as Rota;
  return { tela: 'hoje' };
}

/** O passo em que a pessoa está. Quem chega direto por um endereço está na base. */
export function passoAtual(): Passo {
  return history.state ?? { nivel: 0 };
}

/**
 * Onde a próxima tela fica no histórico. As abas ficam um passo acima de Hoje. Perguntas
 * e Sobre ficam um passo acima de quem as abriu. Anterior e Próxima não empilham.
 */
export function proximoPasso(atual: Rota, nova: Rota, passo: Passo): Passo {
  if (nova.tela === 'hoje') return { nivel: 0 };
  if (nova.tela === 'pergunta' && atual.tela === 'pergunta') return { nivel: passo.nivel, origem: passo.origem };
  if (nova.tela === 'pergunta' || nova.tela === 'sobre') return { nivel: passo.nivel + 1, origem: atual.tela };
  return { nivel: 1 };
}

/**
 * Liga os links do app e o botão Voltar do aparelho. O link do topo, marcado com
 * data-voltar, faz o mesmo que o botão Voltar.
 */
export function ligarRotas(desenhar: (volta?: Passo) => void): void {
  history.scrollRestoration = 'manual';
  let destino: { hash: string; passo: Passo } | null = null;

  window.addEventListener('popstate', () => {
    if (destino && location.hash !== destino.hash) history.replaceState(destino.passo, '', destino.hash);
    destino = null;
    desenhar(passoAtual());
  });

  document.addEventListener('click', (evento) => {
    const link = (evento.target as Element).closest<HTMLAnchorElement>('a[href^="#/"]');
    if (!link || evento.ctrlKey || evento.metaKey || evento.shiftKey) return;
    evento.preventDefault();

    const atual = lerRota(location.hash);
    const nova = lerRota(link.hash);
    const passo = passoAtual();
    if ('voltar' in link.dataset && passo.nivel > 0) return history.back();
    if (JSON.stringify(nova) === JSON.stringify(atual)) return window.scrollTo({ top: 0, behavior: 'smooth' });

    const proximo = proximoPasso(atual, nova, passo);
    if (proximo.nivel < passo.nivel) {
      // Desce os passos que sobram, em vez de empilhar mais um.
      destino = { hash: link.hash, passo: proximo };
      return history.go(proximo.nivel - passo.nivel);
    }
    if (proximo.nivel === passo.nivel) {
      history.replaceState(proximo, '', link.hash);
    } else {
      history.replaceState({ ...passo, rolagem: window.scrollY, foco: link.hash }, '');
      history.pushState(proximo, '', link.hash);
    }
    desenhar();
  });
}
