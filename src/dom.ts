type Filho = Node | string | null | undefined | false;
type Atributos = Record<string, string | ((evento: Event) => void) | undefined>;

/** Cria um elemento. Textos entram sempre como texto, nunca como HTML. */
export function el<T extends keyof HTMLElementTagNameMap>(
  tag: T,
  atributos: Atributos = {},
  ...filhos: Filho[]
): HTMLElementTagNameMap[T] {
  const elemento = document.createElement(tag);
  for (const [nome, valor] of Object.entries(atributos)) {
    if (typeof valor === 'function') elemento.addEventListener(nome, valor);
    else if (valor !== undefined) elemento.setAttribute(nome, valor);
  }
  elemento.append(...filhos.filter((f): f is Node | string => f != null && f !== false));
  return elemento;
}

/** Transforma um SVG escrito no próprio código em elemento. Não usar com dados de fora. */
export function svg(marcacao: string): Element {
  const molde = document.createElement('template');
  molde.innerHTML = marcacao;
  return molde.content.firstElementChild!;
}
