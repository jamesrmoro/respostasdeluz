// A lista de apps da Sprint Codes e o contato, lidos do apps.json. O arquivo vem de fora
// do app, então nada entra na tela sem passar por lerVitrine.

import { CONTATO, ENDERECO_VITRINE, PACOTE } from '../config';
import { guardar, ler } from './armazenamento';

export interface AppDaVitrine {
  pacote: string;
  nome: string;
  icone: string;
  link: string;
}

export interface Contato {
  email: string;
  /** Só números, com o código do país. */
  whatsapp: string;
}

export interface Vitrine {
  contato: Contato;
  apps: AppDaVitrine[];
}

type Dados = Record<string, unknown>;

const ehObjeto = (valor: unknown): valor is Dados => typeof valor === 'object' && valor !== null;
const texto = (valor: unknown) => (typeof valor === 'string' ? valor.trim() : '');

/** Devolve o endereço só se for https. Barra javascript:, http: e texto solto. */
function https(valor: unknown): string {
  try {
    const endereco = new URL(texto(valor));
    return endereco.protocol === 'https:' ? endereco.href : '';
  } catch {
    return '';
  }
}

function lerContato(dados: unknown): Contato {
  if (!ehObjeto(dados)) return CONTATO;
  const email = texto(dados.email);
  const whatsapp = texto(dados.whatsapp).replace(/\D/g, '');
  const contato = {
    email: /^[^\s@?&]+@[^\s@?&]+\.[^\s@?&]+$/.test(email) ? email : '',
    whatsapp: whatsapp.length >= 11 && whatsapp.length <= 15 ? whatsapp : '',
  };
  return contato.email || contato.whatsapp ? contato : CONTATO;
}

/**
 * Confere o apps.json: só itens ativos, com links https, na ordem definida e sem o próprio
 * app. Devolve null quando o arquivo não tem o formato combinado.
 */
export function lerVitrine(dados: unknown, proprioPacote = PACOTE): Vitrine | null {
  if (!ehObjeto(dados) || !Array.isArray(dados.apps)) return null;

  const vistos = new Set([proprioPacote]);
  const apps = dados.apps
    .filter((a): a is Dados => ehObjeto(a) && a.ativo === true)
    .sort((a, b) => (Number(a.ordem) || 0) - (Number(b.ordem) || 0))
    .map((a) => ({ pacote: texto(a.pacote), nome: texto(a.nome), icone: https(a.icone), link: https(a.link) }))
    .filter(({ pacote, nome, link }) => {
      const serve = pacote !== '' && nome !== '' && link !== '' && !vistos.has(pacote);
      vistos.add(pacote);
      return serve;
    });
  return { contato: lerContato(dados.contato), apps };
}

/** A última lista recebida. Serve para abrir na hora e para quando não há internet. */
export function vitrineGuardada(): Vitrine | null {
  return lerVitrine(ler('vitrine'));
}

/** Busca a lista atual e guarda uma cópia. Devolve null sem internet ou com arquivo inválido. */
export async function buscarVitrine(): Promise<Vitrine | null> {
  try {
    const resposta = await fetch(ENDERECO_VITRINE);
    if (!resposta.ok) return null;
    const dados: unknown = await resposta.json();
    const vitrine = lerVitrine(dados);
    if (vitrine) guardar('vitrine', dados);
    return vitrine;
  } catch {
    return null;
  }
}
