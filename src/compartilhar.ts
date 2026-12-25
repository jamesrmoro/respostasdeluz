import { avisar } from './aviso';
import type { Pergunta } from './dados/perguntas';

/**
 * Envia a pergunta e a resposta como texto. A imagem vertical do briefing entra
 * na etapa 5, neste mesmo lugar.
 */
export async function compartilhar(p: Pergunta): Promise<void> {
  const texto = `${p.pergunta}\n\n${p.resposta}\n\nO Livro dos Espíritos, pergunta ${p.id}\nApp Respostas de Luz`;
  try {
    if (navigator.share) {
      await navigator.share({ title: 'Respostas de Luz', text: texto });
    } else {
      await navigator.clipboard.writeText(texto);
      avisar('Texto copiado');
    }
  } catch (erro) {
    // AbortError: a pessoa fechou a janela de compartilhar.
    if ((erro as Error).name !== 'AbortError') avisar('Não foi possível compartilhar');
  }
}
