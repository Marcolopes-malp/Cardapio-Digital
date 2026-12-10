import { NextResponse } from "next/server";
import { estaAutenticadoAdmin } from "@/lib/auth";
import { buscarCategoriasComProdutos, buscarEstabelecimentoPublico } from "@/lib/cardapio-query";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!(await estaAutenticadoAdmin())) {
    return NextResponse.json({ erro: "Não autorizado." }, { status: 401 });
  }
  const [estabelecimento, categorias] = await Promise.all([
    buscarEstabelecimentoPublico(),
    buscarCategoriasComProdutos(true),
  ]);
  return NextResponse.json({ estabelecimento, categorias });
}
