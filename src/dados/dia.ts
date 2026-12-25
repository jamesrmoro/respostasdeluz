/** Dia do calendário no horário do aparelho, no formato AAAA-MM-DD. */
export function diaLocal(data: Date): string {
  const dois = (n: number) => String(n).padStart(2, '0');
  return `${data.getFullYear()}-${dois(data.getMonth() + 1)}-${dois(data.getDate())}`;
}

/** O dia de hoje. No npm run dev, /?dia=2027-01-05 simula outra data. */
export function hoje(): string {
  if (import.meta.env.DEV) {
    const simulado = new URLSearchParams(location.search).get('dia');
    if (simulado && /^\d{4}-\d{2}-\d{2}$/.test(simulado)) return simulado;
  }
  return diaLocal(new Date());
}

/** "2026-12-25" vira "Sexta, 25 de dezembro". */
export function porExtenso(dia: string): string {
  const [ano = 0, mes = 1, numero = 1] = dia.split('-').map(Number);
  const texto = new Intl.DateTimeFormat('pt-BR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(new Date(ano, mes - 1, numero));
  const curto = texto.replace('-feira', '').replace(/\b1 de /, '1º de ');
  return curto.charAt(0).toUpperCase() + curto.slice(1);
}
