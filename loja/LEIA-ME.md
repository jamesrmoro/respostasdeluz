# Google Play

O que já está pronto e o que falta para publicar. As regras foram conferidas na Ajuda do Play Console em 25/12/2026.

| Arquivo | Uso |
| --- | --- |
| `icone-512.png` | Ícone do app |
| `destaque-1024x500.png` | Recurso gráfico. O original editável é `destaque.svg` |
| `capturas/` | Capturas de tela para enviar. Só aparece quando os textos mostrados estão aprovados |
| `capturas-provisorias/` | Só para ver como vai ficar. Mostram perguntas em rascunho, não envie |
| `textos.md` | Nome, descrições, novidades e textos alternativos |

## Ordem para publicar

1. **Aprovar o conteúdo.** A proposta é lançar com 60 perguntas. Veja `conteudo/LEIA-ME.md`.
2. **Publicar o site** no Firebase. Veja o `README.md`.
3. **Refazer as imagens** com os textos aprovados:

```bash
npm run loja
```

4. **Gerar o .aab** no PWA Builder Pro, com os valores abaixo.
5. **Enviar para o teste interno** e ligar o app ao site, com o `assetlinks.json`.
6. **Preencher a ficha** e as declarações.
7. **Fazer o teste fechado**, se a conta exigir, e enviar para revisão.

O comando do passo 3 usa o Playwright. Se ele faltar, rode uma vez:

```bash
npm install --no-save playwright
```

```bash
npx playwright install chromium
```

## Gerar o .aab

| Campo | Valor |
| --- | --- |
| Endereço | O do Firebase, com `https://` e `/` no fim |
| Package ID | `br.com.sprintcodes.respostasdeluz`, provisório. Depois de publicado, não muda mais |
| Nome do app e nome no celular | Respostas de Luz |
| Versão | 1.0.0, código 1. O código sobe a cada envio |
| Cor da barra de status e da abertura | `#2A2468` |
| Cor da barra de navegação | `#FFFFFF`, igual ao menu do app |
| Exibição | standalone |
| Nível de API alvo | 36 (Android 16) ou mais novo. A Google Play exige isso de apps novos [desde 31/08/2026](https://support.google.com/googleplay/android-developer/answer/11926878?hl=pt-BR) |
| Notificações, localização e cobrança | Desligadas |

Guarde a chave de upload e a senha fora do repositório.

Se o Package ID mudar, troque também em `src/config.ts` e em `public/manifest.webmanifest`. O `npm test` avisa se um ficar diferente do outro.

## Ligar o app ao site

Sem isto, o app abre com a barra do navegador no topo.

1. No Play Console, abra o app e vá em Protegido com o Google Play, Proteção da Google Play Store, Gerencie a Assinatura de Apps do Google Play.
2. Em **Chave de assinatura do app**, copie a impressão digital SHA-256. Se aparecerem três chaves, [copie as três](https://support.google.com/googleplay/android-developer/answer/9842756?hl=pt-BR).
3. Crie `public/.well-known/assetlinks.json` com ela:

```json
[
  {
    "relation": ["delegate_permission/common.handle_all_urls"],
    "target": {
      "namespace": "android_app",
      "package_name": "br.com.sprintcodes.respostasdeluz",
      "sha256_cert_fingerprints": ["COLE A IMPRESSÃO DIGITAL AQUI"]
    }
  }
]
```

4. Rode `npm test`, que confere o arquivo, e publique com `npm run deploy`.
5. Abra `https://ENDERECO/.well-known/assetlinks.json` no navegador para confirmar. Depois instale o app de novo.

## Ficha da loja

- **Categoria sugerida:** Livros e referências.
- **E-mail de contato:** obrigatório e público. O provisório é `contato@sprintcodes.com.br`.
- **Site:** o endereço do Firebase.
- **Textos e imagens:** os desta pasta.

## Declarações em "Conteúdo do app"

São sugestões a partir do que o app faz hoje. Quem responde pela conta precisa confirmar cada uma.

| Declaração | Resposta sugerida | Motivo |
| --- | --- | --- |
| Política de privacidade | `https://ENDERECO/privacidade/` | Precisa estar no ar antes do envio |
| Anúncios | Não | Uma seção no menu para os seus outros apps [não conta como anúncio](https://support.google.com/googleplay/android-developer/answer/9859455?hl=pt-BR). Um banner contaria |
| Detalhes de login | Nada é restrito | O app não tem login |
| Público-alvo | 13 a 15, 16 a 17 e 18 ou mais | Abaixo de 13, valem as [regras para famílias](https://support.google.com/googleplay/android-developer/answer/9867159?hl=pt-BR) |
| Classificação do conteúdo | Não para violência, sexo, drogas, apostas, compras, conversa entre usuários e localização | Refaça o questionário se entrarem temas como suicídio |
| Segurança dos dados | Não coleta nem compartilha | Progresso, favoritas e letra ficam no aparelho e [não precisam ser declarados](https://support.google.com/googleplay/android-developer/answer/10787469?hl=pt-BR) |
| Notícias, governo, finanças, saúde e ID de publicidade | Não se aplicam | O app não tem nada disso |

**Endereço IP:** o Firebase Hosting recebe o IP de cada conexão e [guarda por alguns meses](https://firebase.google.com/support/privacy), para evitar abusos e medir o uso. O app não usa o IP para nada, e a política de privacidade explica isso. A Google pede que a resposta siga o uso que você faz dele, então confirme esse ponto antes de enviar.

## Teste fechado

Conta pessoal criada depois de 13/11/2023 precisa de um [teste fechado com pelo menos 12 pessoas por 14 dias seguidos](https://support.google.com/googleplay/android-developer/answer/14151465?hl=pt-BR) antes de pedir a publicação. Se for o caso, comece por aí, porque é o que mais demora.
