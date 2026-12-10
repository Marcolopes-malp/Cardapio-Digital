# Cardápio Digital — Pedidos via WhatsApp

Sistema leve e completo de **Cardápio Digital** pensado para **pequenos comércios locais** (pizzarias, lanchonetes, padarias, cafeterias, restaurantes de bairro), **100% independente de APIs externas** (sem gateway de pagamento, sem e-mail transacional e sem S3).

## O que está incluído

- **Cardápio Público (`/`)**: mobile-first, sem login para o cliente final, busca em tempo real, navegação por categorias, variações de tamanho/preço, adicionais/complementos obrigatórios e opcionais, selos (Mais pedido, Promoção, Vegetariano, etc.) e suporte a QR Code por mesa (`/?mesa=5`).
- **Sacola + Envio no WhatsApp**: o cliente escolhe **Na mesa**, **Retirada** ou **Entrega**, informa o nome/endereço/forma de pagamento e abre o WhatsApp já com o pedido formatado para o número do comércio (além de botão de copiar resumo).
- **Painel Administrativo (`/admin`)**:
  - **Cardápio**: criar/editar/reordenar/ocultar categorias, criar/editar/pausar produtos em 1 clique, upload local de imagens, variações e grupos de complementos.
  - **QR Codes**: QR Code geral para balcão/Instagram + gerador de folha A4 imprimível com QR Codes numerados por mesa.
  - **Configurações**: status Aberto/Fechado, número do WhatsApp, horários, endereço, capa/logo, taxa de entrega e troca de senha.

## Como rodar localmente

```bash
cd ~/Documents/Cardapio-Digital
npm install
npm run setup
npm run dev
```

Depois acesse:

- **Cardápio público:** `http://localhost:3010`
- **Cardápio simulando Mesa 5:** `http://localhost:3010/?mesa=5`
- **Painel administrativo:** `http://localhost:3010/admin` (senha inicial padrão: `admin123`)

## Scripts úteis

- `npm run dev` — inicia em modo desenvolvimento na porta `3010`
- `npm run build` / `npm run start` — build e execução em produção
- `npm run setup` — gera Prisma Client, cria o banco SQLite local e popula o cardápio de demonstração
- `npm run lint` — validação ESLint
- `npm run format` — formatação Prettier
- `npm run typecheck` — checagem de tipos TypeScript
