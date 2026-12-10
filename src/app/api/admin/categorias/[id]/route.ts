import { NextResponse } from "next/server";
import { estaAutenticadoAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

interface Contexto {
  params: Promise<{ id: string }>;
}

export async function PUT(request: Request, contexto: Contexto) {
  if (!(await estaAutenticadoAdmin())) {
    return NextResponse.json({ erro: "Não autorizado." }, { status: 401 });
  }

  const { id } = await contexto.params;
  const body = (await request.json().catch(() => null)) as {
    nome?: string;
    icone?: string;
    ativa?: boolean;
  } | null;

  if (!body) {
    return NextResponse.json({ erro: "Dados inválidos." }, { status: 400 });
  }

  const dados: { nome?: string; icone?: string; ativa?: boolean } = {};
  if (typeof body.nome === "string" && body.nome.trim()) dados.nome = body.nome.trim();
  if (typeof body.icone === "string" && body.icone.trim()) dados.icone = body.icone.trim();
  if (typeof body.ativa === "boolean") dados.ativa = body.ativa;

  const atualizada = await prisma.categoria.update({
    where: { id },
    data: dados,
  });

  return NextResponse.json(atualizada);
}

export async function DELETE(_request: Request, contexto: Contexto) {
  if (!(await estaAutenticadoAdmin())) {
    return NextResponse.json({ erro: "Não autorizado." }, { status: 401 });
  }

  const { id } = await contexto.params;
  await prisma.categoria.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
