import { NextResponse } from "next/server";
import { estaAutenticadoAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  if (!(await estaAutenticadoAdmin())) {
    return NextResponse.json({ erro: "Não autorizado." }, { status: 401 });
  }

  const body = (await request.json().catch(() => null)) as { ids?: string[] } | null;
  if (!Array.isArray(body?.ids) || body.ids.length === 0) {
    return NextResponse.json({ erro: "Lista de IDs inválida." }, { status: 400 });
  }

  await prisma.$transaction(
    body.ids.map((id, indice) =>
      prisma.categoria.update({
        where: { id },
        data: { ordem: indice },
      }),
    ),
  );

  return NextResponse.json({ ok: true });
}
