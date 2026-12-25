import { CONTATO } from '../config';
import { buscarVitrine, vitrineGuardada, type AppDaVitrine, type Vitrine } from '../dados/vitrine';
import { el } from '../dom';
import { icone } from '../estilo/icones';
import { ceu } from './ceu';
import { botoesDeContato } from './contato';

/** Abre com a última lista guardada e troca pela atual assim que ela chega. */
export function telaOutrosApps(): Node[] {
  const lista = el('div', { 'aria-live': 'polite' });
  const contato = el('section', { class: 'contato' });
  let naTela = '';

  const mostrar = (vitrine: Vitrine) => {
    const nova = JSON.stringify(vitrine);
    if (nova === naTela) return;
    naTela = nova;
    lista.replaceChildren(...(vitrine.apps.length > 0 ? comApps(vitrine.apps) : [semApps()]));
    contato.replaceChildren(...blocoDeContato(vitrine));
  };

  const buscar = async () => {
    const guardada = vitrineGuardada();
    if (guardada) mostrar(guardada);
    else lista.replaceChildren(el('p', { class: 'texto esperando' }, 'Carregando'));

    const atual = await buscarVitrine();
    if (atual) mostrar(atual);
    else if (!guardada) lista.replaceChildren(...semInternet(() => void buscar()));
  };

  contato.replaceChildren(...blocoDeContato({ contato: CONTATO, apps: [] }));
  void buscar();
  return [ceu({ titulo: 'Outros apps', cena: 'vento-01' }), el('div', { class: 'pagina' }, lista, contato)];
}

function comApps(apps: AppDaVitrine[]): Node[] {
  return [
    el('p', { class: 'texto' }, 'Toque em um app para ver na Google Play.'),
    el('ul', { class: 'vitrine' }, ...apps.map(app)),
  ];
}

function app({ nome, icone: endereco, link }: AppDaVitrine): HTMLElement {
  const semImagem = () => el('span', { class: 'vitrine-icone', 'aria-hidden': 'true' }, nome.charAt(0));
  const imagem = el('img', {
    error: () => imagem.replaceWith(semImagem()),
    class: 'vitrine-icone',
    src: endereco,
    alt: '',
    width: '96',
    height: '96',
    decoding: 'async',
  });
  return el(
    'li',
    {},
    el('a', { href: link, target: '_blank', rel: 'noopener' }, endereco ? imagem : semImagem(), nome),
  );
}

const semApps = () => el('p', { class: 'texto' }, 'Novos apps estão a caminho.');

function semInternet(tentarDeNovo: () => void): Node[] {
  return [
    el('p', { class: 'texto' }, 'Para ver a lista pela primeira vez, conecte à internet.'),
    el(
      'div',
      { class: 'acoes' },
      el('button', { class: 'botao cheio', type: 'button', click: tentarDeNovo }, icone('repetir'), 'Tentar de novo'),
    ),
  ];
}

function blocoDeContato({ contato }: Vitrine): Node[] {
  return [el('h2', {}, 'Fale com a Sprint Codes'), botoesDeContato(contato)];
}
