import { NextResponse } from "next/server";
import { estaAutenticadoAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  if (!(await estaAutenticadoAdmin())) {
    return NextResponse.json({ erro: "Não autorizado." }, { status: 401 });
  }

  const body = (await request.json().catch(() => null)) as { nome?: string; icone?: string } | null;
  const nome = body?.nome?.trim();
  if (!nome) {
    return NextResponse.json({ erro: "Informe o nome da categoria." }, { status: 400 });
  }

  const ultima = await prisma.categoria.findFirst({
    orderBy: { ordem: "desc" },
    select: { ordem: true },
  });

  const criada = await prisma.categoria.create({
    data: {
      nome,
      icone: body?.icone?.trim() || "pratos",
      ordem: (ultima?.ordem ?? -1) + 1,
      ativa: true,
    },
  });

  return NextResponse.json(criada, { status: 201 });
}
