// Dados da pessoa, guardados só no aparelho (localStorage).

const PREFIXO = 'respostas-de-luz.';

// Alguns navegadores bloqueiam o localStorage. Nesse caso vale só até fechar o app.
const reserva = new Map<string, string>();

export function ler(chave: string): unknown {
  let texto: string | null;
  try {
    texto = localStorage.getItem(PREFIXO + chave);
  } catch {
    texto = reserva.get(chave) ?? null;
  }
  if (texto === null) return undefined;
  try {
    return JSON.parse(texto);
  } catch {
    return undefined;
  }
}

export function guardar(chave: string, valor: unknown): void {
  const texto = JSON.stringify(valor);
  try {
    localStorage.setItem(PREFIXO + chave, texto);
  } catch {
    reserva.set(chave, texto);
  }
}
