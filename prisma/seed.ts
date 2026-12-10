import { PrismaClient } from "@prisma/client";
import { hashSenha } from "../src/lib/auth";

const prisma = new PrismaClient();

async function main() {
  const senhaInicial = process.env.ADMIN_SENHA_INICIAL || "admin123";

  const existente = await prisma.estabelecimento.findUnique({ where: { id: "principal" } });
  if (existente) {
    console.log("✓ Banco já populado. Nada foi sobrescrito.");
    return;
  }

  await prisma.estabelecimento.create({
    data: {
      id: "principal",
      nome: "Cantina da Vila",
      subtitulo: "Pizzaria & Cozinha Artesanal",
      categoria: "Pizzaria",
      whatsapp: "5511999999999",
      endereco: "Rua das Palmeiras, 240 · Centro",
      horario: "Terça a Domingo · 18h às 23h30",
      aberto: true,
      taxaEntrega: 7,
      aceitaMesa: true,
      aceitaRetirada: true,
      aceitaEntrega: true,
      mensagemBoasVindas: "Peça direto pelo cardápio digital e finalize no nosso WhatsApp sem precisar de cadastro.",
      capa: "/restaurantes/speranza.jpg",
      senhaAdminHash: hashSenha(senhaInicial),
    },
  });

  /* ── 1. Entradas ── */
  await prisma.categoria.create({
    data: {
      nome: "Entradas",
      icone: "entradas",
      ordem: 0,
      ativa: true,
      produtos: {
        create: [
          {
            nome: "Bruschetta al Pomodoro",
            descricao: "Pão italiano tostado na brasa com tomate fresco, manjericão, alho assado e azeite extravirgem.",
            preco: 28,
            foto: "/pratos/ent-01.jpg",
            porcao: "4 unidades",
            tags: JSON.stringify(["Mais pedido", "Vegetariano"]),
            disponivel: true,
            ordem: 0,
          },
          {
            nome: "Focaccia de Alecrim e Flor de Sal",
            descricao: "Massa de fermentação natural assada na hora com azeite de ervas e sal marinho.",
            preco: 24,
            foto: "/pratos/ent-02.jpg",
            porcao: "Serve 2",
            tags: JSON.stringify(["Vegetariano", "Serve 2"]),
            disponivel: true,
            ordem: 1,
          },
          {
            nome: "Carpaccio Clássico",
            descricao: "Lâminas finas de filé mignon com molho de alcaparras, rúcula fresca e lascas de parmesão.",
            preco: 42,
            foto: "/pratos/ent-03.jpg",
            porcao: "Porção individual",
            tags: JSON.stringify(["Novidade"]),
            disponivel: true,
            ordem: 2,
          },
        ],
      },
    },
  });

  /* ── 2. Pizzas Artesanais ── */
  await prisma.categoria.create({
    data: {
      nome: "Pizzas Artesanais",
      icone: "pizzas",
      ordem: 1,
      ativa: true,
      produtos: {
        create: [
          {
            nome: "Margherita Especial",
            descricao: "Molho de tomate pelati italiano, mozzarella de búfala fresca, manjericão e fio de azeite.",
            preco: 48,
            foto: "/pratos/pza-01.jpg",
            tags: JSON.stringify(["Mais pedido", "Vegetariano"]),
            disponivel: true,
            ordem: 0,
            variacoes: {
              create: [
                { nome: "Broto (4 fatias)", preco: 42, ordem: 0 },
                { nome: "Grande (8 fatias)", preco: 64, ordem: 1 },
              ],
            },
            gruposComplemento: {
              create: [
                {
                  nome: "Borda",
                  obrigatorio: true,
                  min: 1,
                  max: 1,
                  ordem: 0,
                  opcoes: {
                    create: [
                      { nome: "Tradicional (sem recheio)", preco: 0, ordem: 0 },
                      { nome: "Recheada com Catupiry", preco: 12, ordem: 1 },
                      { nome: "Recheada com Cheddar", preco: 12, ordem: 2 },
                    ],
                  },
                },
                {
                  nome: "Adicionais extras",
                  obrigatorio: false,
                  min: 0,
                  max: 3,
                  ordem: 1,
                  opcoes: {
                    create: [
                      { nome: "Azeitonas pretas", preco: 5, ordem: 0 },
                      { nome: "Tomate seco", preco: 7, ordem: 1 },
                      { nome: "Rúcula fresca", preco: 5, ordem: 2 },
                    ],
                  },
                },
              ],
            },
          },
          {
            nome: "Calabresa da Casa",
            descricao: "Calabresa artesanal fatiada fina, cebola roxa marinada, orégano fresco e azeitonas pretas.",
            preco: 46,
            foto: "/pratos/pza-02.jpg",
            tags: JSON.stringify(["Mais pedido"]),
            disponivel: true,
            ordem: 1,
            variacoes: {
              create: [
                { nome: "Broto (4 fatias)", preco: 40, ordem: 0 },
                { nome: "Grande (8 fatias)", preco: 62, ordem: 1 },
              ],
            },
            gruposComplemento: {
              create: [
                {
                  nome: "Borda",
                  obrigatorio: true,
                  min: 1,
                  max: 1,
                  ordem: 0,
                  opcoes: {
                    create: [
                      { nome: "Tradicional (sem recheio)", preco: 0, ordem: 0 },
                      { nome: "Recheada com Catupiry", preco: 12, ordem: 1 },
                    ],
                  },
                },
              ],
            },
          },
          {
            nome: "Quattro Formaggi",
            descricao: "Mozzarella fior di latte, gorgonzola doce, provolone defumado e parmesão 12 meses.",
            preco: 52,
            foto: "/pratos/pza-03.jpg",
            tags: JSON.stringify(["Vegetariano"]),
            disponivel: true,
            ordem: 2,
            variacoes: {
              create: [
                { nome: "Broto (4 fatias)", preco: 45, ordem: 0 },
                { nome: "Grande (8 fatias)", preco: 68, ordem: 1 },
              ],
            },
          },
          {
            nome: "Pepperoni Picante & Mel",
            descricao: "Pepperoni crocante, mozzarella derretida, pimenta calabresa e toque de mel silvestre.",
            preco: 54,
            foto: "/pratos/pza-04.jpg",
            tags: JSON.stringify(["Promoção", "Picante"]),
            disponivel: true,
            ordem: 3,
            variacoes: {
              create: [
                { nome: "Broto (4 fatias)", preco: 44, ordem: 0 },
                { nome: "Grande (8 fatias)", preco: 66, ordem: 1 },
              ],
            },
          },
        ],
      },
    },
  });

  /* ── 3. Massas ── */
  await prisma.categoria.create({
    data: {
      nome: "Massas",
      icone: "massas",
      ordem: 2,
      ativa: true,
      produtos: {
        create: [
          {
            nome: "Lasanha à Bolonhesa",
            descricao: "Massa fresca intercalada com ragu de carne cozido lentamente, molho bechamel e gratinado.",
            preco: 54,
            foto: "/pratos/msa-01.jpg",
            porcao: "450g",
            tags: JSON.stringify(["Mais pedido"]),
            disponivel: true,
            ordem: 0,
          },
          {
            nome: "Fettuccine Alfredo com Escalope",
            descricao: "Fettuccine artesanal no creme de parmesão fresco servido com escalope grelhado.",
            preco: 58,
            foto: "/pratos/msa-02.jpg",
            porcao: "Individual",
            tags: JSON.stringify(["Novidade"]),
            disponivel: true,
            ordem: 1,
          },
          {
            nome: "Nhoque ao Sugo & Manjericão",
            descricao: "Nhoque de batata asterix feito na casa com molho de tomates frescos e queijo ralado.",
            preco: 44,
            foto: "/pratos/msa-03.jpg",
            porcao: "Individual",
            tags: JSON.stringify(["Vegetariano"]),
            disponivel: false,
            ordem: 2,
          },
        ],
      },
    },
  });

  /* ── 4. Bebidas ── */
  await prisma.categoria.create({
    data: {
      nome: "Bebidas",
      icone: "bebidas",
      ordem: 3,
      ativa: true,
      produtos: {
        create: [
          {
            nome: "Soda Italiana de Frutas Vermelhas",
            descricao: "Água com gás, xarope artesanal de morango e amora, gelo e folha de hortelã.",
            preco: 16,
            foto: "/pratos/beb-01.jpg",
            porcao: "350ml",
            tags: JSON.stringify(["Mais pedido"]),
            disponivel: true,
            ordem: 0,
          },
          {
            nome: "Chopp Pilsen Artesanal",
            descricao: "Chopp leve e refrescante tirado na temperatura ideal com colarinho cremoso.",
            preco: 15,
            foto: "/pratos/beb-02.jpg",
            porcao: "350ml",
            tags: JSON.stringify([]),
            disponivel: true,
            ordem: 1,
          },
          {
            nome: "Refrigerante Lata",
            descricao: "Bem gelado, servido com gelo e limão opcional.",
            preco: 8,
            foto: "/pratos/beb-04.jpg",
            porcao: "350ml",
            tags: JSON.stringify([]),
            disponivel: true,
            ordem: 2,
            gruposComplemento: {
              create: [
                {
                  nome: "Escolha o sabor",
                  obrigatorio: true,
                  min: 1,
                  max: 1,
                  ordem: 0,
                  opcoes: {
                    create: [
                      { nome: "Coca-Cola Original", preco: 0, ordem: 0 },
                      { nome: "Coca-Cola Zero", preco: 0, ordem: 1 },
                      { nome: "Guaraná Antarctica", preco: 0, ordem: 2 },
                    ],
                  },
                },
              ],
            },
          },
        ],
      },
    },
  });

  /* ── 5. Sobremesas ── */
  await prisma.categoria.create({
    data: {
      nome: "Sobremesas",
      icone: "sobremesas",
      ordem: 4,
      ativa: true,
      produtos: {
        create: [
          {
            nome: "Tiramisù Clássico",
            descricao: "Biscoito embebido em café espresso, creme de mascarpone leve e cacau 100% polvilhado.",
            preco: 26,
            foto: "/pratos/sob-01.jpg",
            tags: JSON.stringify(["Mais pedido"]),
            disponivel: true,
            ordem: 0,
          },
          {
            nome: "Cannoli Siciliano",
            descricao: "Massa crocante recheada na hora com creme de ricota doce e gotas de chocolate.",
            preco: 22,
            foto: "/pratos/sob-02.jpg",
            porcao: "2 unidades",
            tags: JSON.stringify(["Novidade"]),
            disponivel: true,
            ordem: 1,
          },
        ],
      },
    },
  });

  console.log("✓ Seed concluído com sucesso! Senha inicial do /admin:", senhaInicial);
}

main()
  .catch((erro) => {
    console.error(erro);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
