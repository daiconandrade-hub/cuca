# Cucas da Dona Vilma — App de Pedidos (PWA)

Um app leve e instalável (PWA) para seus clientes montarem o pedido de *cucas* e finalizarem pelo **WhatsApp**.

## Como usar (teste rápido)
1. Abra `index.html` no navegador (de preferência no celular).
2. Clique em **Instalar app** (se disponível) para adicionar à tela inicial.
3. Ajuste o número do WhatsApp no arquivo `main.js` (linha `whatsappNumber`) com DDI+DDD+número, apenas dígitos.
4. Monte um pedido e toque em **Enviar pedido via WhatsApp**.

## Como publicar para os clientes
### Opção A — GitHub Pages (grátis)
1. Crie um repositório no GitHub e envie todos os arquivos.
2. Em **Settings » Pages**, selecione *Deploy from a branch* e a *branch* que contém os arquivos.
3. Compartilhe o link gerado com seus clientes (eles podem instalar como app).

### Opção B — Netlify (grátis)
1. Acesse https://app.netlify.com/ e arraste a pasta do projeto para fazer o deploy.
2. Use o link gerado para divulgar.

## Personalização
- **Preço por kg**: edite `pricePerKg` em `main.js`.
- **Sabores/Tamanhos**: edite `flavors` e `sizes` em `main.js`.
- **Texto de marketing**: edite `marketingText` em `main.js`.
- **Nome da vendedora**: `sellerName` em `main.js`.

## LGPD
O botão de envio só libera após concordar com o envio de dados via WhatsApp.

---

Feito com ❤️ para acelerar seus pedidos.
