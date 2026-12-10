import { NextResponse } from "next/server";
import { estaAutenticadoAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export interface ProdutoPayload {
  categoriaId: string;
  nome: string;
  descricao?: string;
  preco: number;
  foto?: string | null;
  porcao?: string | null;
  tags?: string[];
  disponivel?: boolean;
  variacoes?: { nome: string; preco: number }[];
  gruposComplemento?: {
    nome: string;
    obrigatorio: boolean;
    min: number;
    max: number;
    opcoes: { nome: string; preco: number }[];
  }[];
}

export async function POST(request: Request) {
  if (!(await estaAutenticadoAdmin())) {
    return NextResponse.json({ erro: "Não autorizado." }, { status: 401 });
  }

  const body = (await request.json().catch(() => null)) as ProdutoPayload | null;
  if (!body?.nome?.trim() || !body.categoriaId) {
    return NextResponse.json({ erro: "Informe nome e categoria do produto." }, { status: 400 });
  }

  const variacoesLimpas = (body.variacoes ?? [])
    .filter((v) => v.nome.trim() && Number.isFinite(Number(v.preco)))
    .map((v, idx) => ({
      nome: v.nome.trim(),
      preco: Math.max(0, Number(v.preco)),
      ordem: idx,
    }));

  const precoBase =
    variacoesLimpas.length > 0
      ? Math.min(...variacoesLimpas.map((v) => v.preco))
      : Math.max(0, Number(body.preco) || 0);

  const gruposLimpos = (body.gruposComplemento ?? [])
    .filter((g) => g.nome.trim())
    .map((g, gIdx) => {
      const opcoes = (g.opcoes ?? [])
        .filter((o) => o.nome.trim())
        .map((o, oIdx) => ({
          nome: o.nome.trim(),
          preco: Math.max(0, Number(o.preco) || 0),
          ordem: oIdx,
        }));
      return {
        nome: g.nome.trim(),
        obrigatorio: Boolean(g.obrigatorio),
        min: g.obrigatorio ? Math.max(1, Number(g.min) || 1) : Math.max(0, Number(g.min) || 0),
        max: Math.max(1, Number(g.max) || 1),
        ordem: gIdx,
        opcoes: { create: opcoes },
      };
    });

  const ultimo = await prisma.produto.findFirst({
    where: { categoriaId: body.categoriaId },
    orderBy: { ordem: "desc" },
    select: { ordem: true },
  });

  const criado = await prisma.produto.create({
    data: {
      categoriaId: body.categoriaId,
      nome: body.nome.trim(),
      descricao: body.descricao?.trim() || "",
      preco: precoBase,
      foto: body.foto?.trim() || null,
      porcao: body.porcao?.trim() || null,
      tags: JSON.stringify(Array.isArray(body.tags) ? body.tags : []),
      disponivel: body.disponivel ?? true,
      ordem: (ultimo?.ordem ?? -1) + 1,
      variacoes: { create: variacoesLimpas },
      gruposComplemento: { create: gruposLimpos },
    },
    include: {
      variacoes: true,
      gruposComplemento: { include: { opcoes: true } },
    },
  });

  return NextResponse.json(criado, { status: 201 });
}
