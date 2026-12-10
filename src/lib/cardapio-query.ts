import { prisma } from "@/lib/prisma";
import { parseTags } from "@/lib/format";
import {
  TAGS_DISPONIVEIS,
  type CardapioPublicoDTO,
  type CategoriaDTO,
  type EstabelecimentoPublico,
  type ProdutoTag,
} from "@/types/cardapio";

const TAG_SET = new Set<string>(TAGS_DISPONIVEIS);

const filtrarTags = (raw: string): ProdutoTag[] => parseTags(raw).filter((t): t is ProdutoTag => TAG_SET.has(t));

export async function buscarEstabelecimentoPublico(): Promise<EstabelecimentoPublico | null> {
  const est = await prisma.estabelecimento.findUnique({
    where: { id: "principal" },
    select: {
      id: true,
      nome: true,
      subtitulo: true,
      categoria: true,
      whatsapp: true,
      endereco: true,
      horario: true,
      aberto: true,
      taxaEntrega: true,
      aceitaMesa: true,
      aceitaRetirada: true,
      aceitaEntrega: true,
      mensagemBoasVindas: true,
      logo: true,
      capa: true,
    },
  });
  return est;
}

export async function buscarCategoriasComProdutos(incluirInativas: boolean): Promise<CategoriaDTO[]> {
  const categorias = await prisma.categoria.findMany({
    where: incluirInativas ? undefined : { ativa: true },
    orderBy: [{ ordem: "asc" }, { nome: "asc" }],
    include: {
      produtos: {
        orderBy: [{ ordem: "asc" }, { nome: "asc" }],
        include: {
          variacoes: { orderBy: [{ ordem: "asc" }, { preco: "asc" }] },
          gruposComplemento: {
            orderBy: [{ ordem: "asc" }],
            include: {
              opcoes: { orderBy: [{ ordem: "asc" }] },
            },
          },
        },
      },
    },
  });

  return categorias.map((cat) => ({
    id: cat.id,
    nome: cat.nome,
    icone: cat.icone,
    ordem: cat.ordem,
    ativa: cat.ativa,
    produtos: cat.produtos.map((prod) => ({
      id: prod.id,
      categoriaId: prod.categoriaId,
      nome: prod.nome,
      descricao: prod.descricao,
      preco: prod.preco,
      foto: prod.foto,
      porcao: prod.porcao,
      tags: filtrarTags(prod.tags),
      disponivel: prod.disponivel,
      ordem: prod.ordem,
      variacoes: prod.variacoes.map((v) => ({
        id: v.id,
        nome: v.nome,
        preco: v.preco,
        ordem: v.ordem,
      })),
      gruposComplemento: prod.gruposComplemento.map((g) => ({
        id: g.id,
        nome: g.nome,
        obrigatorio: g.obrigatorio,
        min: g.min,
        max: g.max,
        ordem: g.ordem,
        opcoes: g.opcoes.map((o) => ({
          id: o.id,
          nome: o.nome,
          preco: o.preco,
          ordem: o.ordem,
        })),
      })),
    })),
  }));
}

export async function buscarCardapioPublico(): Promise<CardapioPublicoDTO | null> {
  const [estabelecimento, categorias] = await Promise.all([
    buscarEstabelecimentoPublico(),
    buscarCategoriasComProdutos(false),
  ]);
  if (!estabelecimento) return null;
  return { estabelecimento, categorias };
}
