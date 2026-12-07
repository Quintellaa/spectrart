# Como publicar a landing page da Spectrart

## 1. Publicar na Vercel
1. Crie uma conta em vercel.com (pode entrar com o GitHub).
2. Opção mais fácil: suba esta pasta para um repositório no GitHub e, na Vercel, clique em **Add New → Project** e importe o repositório. Não precisa configurar nada: é um site estático.
3. Ao final, a Vercel mostra o endereço do site (ex.: `spectrart.vercel.app`).

## 2. Prévia do link (WhatsApp / Instagram)
Já está ativa para https://spectrart.vercel.app/. Se um dia usar um domínio próprio, procure por `spectrart.vercel.app` no `index.html` e troque nas 3 linhas da prévia.
Para testar a prévia: https://www.opengraph.xyz/

A imagem de prévia fica em `img/og.jpg`.

## 3. Google Analytics
Configurado dentro do GTM (contêiner `GTM-TCJGDTPW`) com o ID `G-2658F7FER9`. O `index.html` não envia nada direto ao GA4.

Cada clique no WhatsApp vira o evento **whatsapp_click**, com:
   - `produto`: qual produto (ou "geral")
   - `local`: em que parte da página foi o clique
   Para ver por produto: em GA4, **Administrador → Definições personalizadas**, crie as dimensões `produto` e `local`.

## 3b. Google Tag Manager
Instalado com o contêiner `GTM-TCJGDTPW`. O site envia estes eventos para o dataLayer:

| Evento | Quando | Dados |
|---|---|---|
| `whatsapp_click` | Clique em qualquer botão do WhatsApp | `produto`, `local` |
| `faq_open` | Abrir uma pergunta das dúvidas frequentes | `pergunta` |
| `instagram_click` | Clique em link do Instagram | `local` |
| `ver_produtos_click` | Clique em "Ver produtos" | `local` |
| `frete_calculado` | Cálculo de frete com resultado | `produto`, `uf` (o CEP do cliente não é enviado) |

No GTM: crie um acionador **Evento personalizado** com o nome do evento e variáveis **Variável da camada de dados** para cada dado.

O GA4 é enviado só pelo GTM (tag `GA4 - Google Analytics` + 4 tags `GA4 - Evento - ...`). Não adicione o código do gtag de volta no `index.html`, senão tudo conta em dobro.

## 4. Fotos dos produtos
Coloque as fotos na pasta `img` (`ecobag.jpg`, `necessaire.jpg`, `camiseta.jpg`, `caneca.jpg`, `pano-de-prato.jpg`, `vela.jpg`) e liste os nomes em `const FOTOS = [...]` no fim do `index.html`.

## 5. Cálculo de frete (Melhor Envio)
A caixa "Calcule o frete" fica abaixo dos produtos. Ela chama a função `api/frete.js`, que roda na própria Vercel e guarda a chave da Melhor Envio com segurança (a chave nunca aparece na página).

Enquanto não estiver configurado, a caixa mostra a cidade do CEP e oferece pedir a cotação pelo WhatsApp.

**Para ativar:**
1. Crie uma conta gratuita em https://melhorenvio.com.br e complete o cadastro.
2. No painel, procure **Integrações → Permissões de acesso** (ou "Tokens") e gere um novo token com a permissão **shipping-calculate** (cálculo de frete). Copie o token: ele aparece uma vez só.
3. Na Vercel, abra o projeto **spectrart → Settings → Environment Variables** e crie:
   | Nome | Valor |
   |---|---|
   | `ME_TOKEN` | o token copiado |
   | `CEP_ORIGEM` | o CEP de onde as encomendas saem, só números |
   | `ME_USER_AGENT` | `Spectrart (seu-email@exemplo.com)` (exigido pela Melhor Envio) |
   | `ME_AMBIENTE` | `producao` |
4. Em **Deployments**, clique nos três pontinhos do último deploy → **Redeploy**, para a função ler as variáveis.
5. Teste no site com o seu CEP.

**Peso e tamanho das embalagens:** ficam no começo do `api/frete.js` (lista `PRODUTOS`). Os valores atuais são **estimativas** e precisam ser conferidos com as embalagens reais, porque o preço do frete depende deles.

## Coisas que se atualizam sozinhas
- Promoção de Black Friday some a partir de 05/12.
- Pergunta "pedidos para o Natal" some a partir de 11/12.
