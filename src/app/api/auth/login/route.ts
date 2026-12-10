import { NextResponse } from "next/server";
import { COOKIE_SESSAO, criarTokenSessao, verificarSenha } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as { senha?: string } | null;
  const senha = body?.senha?.trim();
  if (!senha) {
    return NextResponse.json({ erro: "Informe a senha de acesso." }, { status: 400 });
  }

  const est = await prisma.estabelecimento.findUnique({
    where: { id: "principal" },
    select: { senhaAdminHash: true },
  });

  if (!est || !verificarSenha(senha, est.senhaAdminHash)) {
    return NextResponse.json({ erro: "Senha incorreta." }, { status: 401 });
  }

  const token = criarTokenSessao();
  const resposta = NextResponse.json({ ok: true });
  resposta.cookies.set(COOKIE_SESSAO, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
  return resposta;
}
