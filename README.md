# Cardápio Digital — Pedidos via WhatsApp

Sistema leve e 100% **front-end** (sem banco de dados e sem APIs externas) de **Cardápio Digital** pensado para **pequenos comércios locais** (pizzarias, lanchonetes, padarias, cafeterias, restaurantes de bairro).

## O que está incluído

- **Cardápio Público (`/`)**: mobile-first, sem login para o cliente final, busca em tempo real, navegação por categorias, variações de tamanho/preço, adicionais/complementos obrigatórios e opcionais, selos (Mais pedido, Promoção, Vegetariano, etc.) e suporte a QR Code por mesa (`/?mesa=5`).
- **Sacola + Envio no WhatsApp**: o cliente escolhe **Na mesa**, **Retirada** ou **Entrega**, informa o nome/endereço/forma de pagamento e abre o WhatsApp já com o pedido formatado para o número do comércio (além de botão de copiar resumo).
- **Painel Administrativo (`/admin`)** _(persistido no navegador para demonstração e customização rápida)_:
  - **Cardápio**: criar/editar/reordenar/ocultar categorias, criar/editar/pausar produtos em 1 clique, fotos locais, variações e grupos de complementos.
  - **QR Codes**: QR Code geral para balcão/Instagram + gerador de folha A4 imprimível com QR Codes numerados por mesa.
  - **Configurações**: status Aberto/Fechado, número do WhatsApp, horários, endereço, capa/logo, taxa de entrega, troca de senha e botão para restaurar o cardápio padrão.

## Como rodar localmente

```bash
cd ~/Documents/Cardapio-Digital
npm install
npm run dev
```

Depois acesse:

- **Cardápio público:** `http://localhost:3010`
- **Cardápio simulando Mesa 5:** `http://localhost:3010/?mesa=5`
- **Painel administrativo:** `http://localhost:3010/admin` (senha padrão: `admin123`)

## Como personalizar os dados padrão do cliente

Edite diretamente o arquivo `src/data/cardapio-inicial.ts` (nome do comércio, WhatsApp, endereço, categorias e itens) e faça o deploy na Vercel — zero banco de dados e zero variável de ambiente!
