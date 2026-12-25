import { describe, expect, it } from 'vitest';
import { lerRota, proximoPasso, type Passo } from '../src/rotas';

/** Segue os endereços a partir de Hoje e devolve o passo em que a pessoa termina. */
function seguir(...enderecos: string[]): Passo {
  let atual = lerRota('#/hoje');
  let passo: Passo = { nivel: 0 };
  for (const endereco of enderecos) {
    const nova = lerRota(endereco);
    passo = proximoPasso(atual, nova, passo);
    atual = nova;
  }
  return passo;
}

describe('endereços', () => {
  it('lê as telas e manda o que não existe para Hoje', () => {
    expect(lerRota('#/pergunta/23')).toEqual({ tela: 'pergunta', id: 23 });
    expect(lerRota('#/sobre')).toEqual({ tela: 'sobre' });
    expect(lerRota('')).toEqual({ tela: 'hoje' });
    expect(lerRota('#/pergunta/abc')).toEqual({ tela: 'hoje' });
    expect(lerRota('#/nada')).toEqual({ tela: 'hoje' });
  });
});

describe('para onde o Voltar leva', () => {
  it('trocar de aba não empilha: de qualquer uma, Voltar leva para Hoje', () => {
    expect(seguir('#/caminho', '#/favoritas', '#/outros-apps')).toEqual({ nivel: 1 });
  });

  it('pergunta aberta de uma lista volta para a lista, mesmo depois de Anterior e Próxima', () => {
    expect(seguir('#/caminho', '#/pergunta/2')).toEqual({ nivel: 2, origem: 'caminho' });
    expect(seguir('#/favoritas', '#/pergunta/2', '#/pergunta/1')).toEqual({ nivel: 2, origem: 'favoritas' });
  });

  it('pergunta anterior aberta de Hoje volta para Hoje', () => {
    expect(seguir('#/pergunta/2')).toEqual({ nivel: 1, origem: 'hoje' });
  });

  it('Sobre volta para a tela em que a pessoa estava', () => {
    expect(seguir('#/caminho', '#/pergunta/2', '#/sobre')).toEqual({ nivel: 3, origem: 'pergunta' });
  });

  it('Hoje e as abas descem na pilha em vez de empilhar', () => {
    expect(seguir('#/caminho', '#/pergunta/2', '#/hoje')).toEqual({ nivel: 0 });
    expect(seguir('#/caminho', '#/pergunta/2', '#/sobre', '#/favoritas')).toEqual({ nivel: 1 });
  });
});
