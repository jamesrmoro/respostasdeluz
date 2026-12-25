import { guardar, ler } from './armazenamento';

/** Números das perguntas guardadas, da mais antiga à mais recente. */
export function lerFavoritas(): number[] {
  const dados = ler('favoritas');
  return Array.isArray(dados) ? dados.filter((id) => Number.isInteger(id)) : [];
}

export function ehFavorita(id: number): boolean {
  return lerFavoritas().includes(id);
}

/** Guarda ou retira. Devolve true quando a pergunta ficou guardada. */
export function alternarFavorita(id: number): boolean {
  const favoritas = lerFavoritas();
  const guardada = favoritas.includes(id);
  guardar('favoritas', guardada ? favoritas.filter((f) => f !== id) : [...favoritas, id]);
  return !guardada;
}
