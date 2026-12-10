import { NextResponse } from "next/server";
import { buscarCardapioPublico } from "@/lib/cardapio-query";

export const dynamic = "force-dynamic";

export async function GET() {
  const dados = await buscarCardapioPublico();
  if (!dados) {
    return NextResponse.json({ erro: "Estabelecimento não configurado. Execute o seed." }, { status: 404 });
  }
  return NextResponse.json(dados);
}
