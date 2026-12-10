import { NextResponse } from "next/server";
import { estaAutenticadoAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import type { ProdutoPayload } from "../route";

interface Contexto {
  params: Promise<{ id: string }>;
}

export async function PUT(request: Request, contexto: Contexto) {
  if (!(await estaAutenticadoAdmin())) {
    return NextResponse.json({ erro: "Não autorizado." }, { status: 401 });
  }

  const { id } = await contexto.params;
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

  const atualizado = await prisma.$transaction(async (tx) => {
    await tx.variacao.deleteMany({ where: { produtoId: id } });
    await tx.grupoComplemento.deleteMany({ where: { produtoId: id } });

    return tx.produto.update({
      where: { id },
      data: {
        categoriaId: body.categoriaId,
        nome: body.nome.trim(),
        descricao: body.descricao?.trim() || "",
        preco: precoBase,
        foto: body.foto?.trim() || null,
        porcao: body.porcao?.trim() || null,
        tags: JSON.stringify(Array.isArray(body.tags) ? body.tags : []),
        disponivel: body.disponivel ?? true,
        variacoes: { create: variacoesLimpas },
        gruposComplemento: { create: gruposLimpos },
      },
      include: {
        variacoes: true,
        gruposComplemento: { include: { opcoes: true } },
      },
    });
  });

  return NextResponse.json(atualizado);
}

export async function PATCH(request: Request, contexto: Contexto) {
  if (!(await estaAutenticadoAdmin())) {
    return NextResponse.json({ erro: "Não autorizado." }, { status: 401 });
  }

  const { id } = await contexto.params;
  const body = (await request.json().catch(() => null)) as { disponivel?: boolean } | null;
  if (typeof body?.disponivel !== "boolean") {
    return NextResponse.json({ erro: "Campo disponivel obrigatório." }, { status: 400 });
  }

  const atualizado = await prisma.produto.update({
    where: { id },
    data: { disponivel: body.disponivel },
  });

  return NextResponse.json(atualizado);
}

export async function DELETE(_request: Request, contexto: Contexto) {
  if (!(await estaAutenticadoAdmin())) {
    return NextResponse.json({ erro: "Não autorizado." }, { status: 401 });
  }

  const { id } = await contexto.params;
  await prisma.produto.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
