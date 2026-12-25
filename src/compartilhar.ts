import { avisar } from './aviso';
import type { Pergunta } from './dados/perguntas';
import { criarImagem } from './imagem';

let ocupado = false;

/** Envia a imagem da pergunta para o app que a pessoa escolher. Onde não dá, salva no aparelho. */
export async function compartilhar(p: Pergunta): Promise<void> {
  if (ocupado) return;
  ocupado = true;
  try {
    const arquivo = new File([await criarImagem(p)], `respostas-de-luz-${p.id}.png`, { type: 'image/png' });
    if (navigator.canShare?.({ files: [arquivo] })) {
      await navigator.share({ files: [arquivo] });
    } else {
      salvar(arquivo);
      avisar('Imagem salva');
    }
  } catch (erro) {
    // AbortError: a pessoa fechou a janela de compartilhar.
    if ((erro as Error).name === 'AbortError') return;
    console.error(erro);
    avisar('Não foi possível compartilhar');
  } finally {
    ocupado = false;
  }
}

function salvar(arquivo: File): void {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(arquivo);
  link.download = arquivo.name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 10_000);
}
