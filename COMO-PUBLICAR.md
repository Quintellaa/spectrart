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
Já está ativo com o ID `G-2658F7FER9` (procure por `GOOGLE ANALYTICS` no `index.html` se precisar trocar).

Cada clique no WhatsApp vira o evento **whatsapp_click**, com:
   - `produto`: qual produto (ou "geral")
   - `local`: em que parte da página foi o clique
   Para ver por produto: em GA4, **Administrador → Definições personalizadas**, crie as dimensões `produto` e `local`.

## 4. Fotos dos produtos
Coloque as fotos na pasta `img` (`ecobag.jpg`, `necessaire.jpg`, `camiseta.jpg`, `caneca.jpg`, `pano-de-prato.jpg`, `vela.jpg`) e liste os nomes em `const FOTOS = [...]` no fim do `index.html`.

## 5. Antes de publicar
- [ ] Trocar os 3 depoimentos de exemplo pelos reais.

## Coisas que se atualizam sozinhas
- Promoção de Black Friday some a partir de 05/12.
- Pergunta "pedidos para o Natal" some a partir de 11/12.
