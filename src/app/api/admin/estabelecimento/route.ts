import { NextResponse } from "next/server";
import { estaAutenticadoAdmin, hashSenha, verificarSenha } from "@/lib/auth";
import { buscarEstabelecimentoPublico } from "@/lib/cardapio-query";
import { normalizarWhatsapp } from "@/lib/format";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!(await estaAutenticadoAdmin())) {
    return NextResponse.json({ erro: "Não autorizado." }, { status: 401 });
  }
  const est = await buscarEstabelecimentoPublico();
  if (!est) {
    return NextResponse.json({ erro: "Estabelecimento não encontrado." }, { status: 404 });
  }
  return NextResponse.json(est);
}

interface AtualizarEstabelecimentoBody {
  nome?: string;
  subtitulo?: string;
  categoria?: string;
  whatsapp?: string;
  endereco?: string;
  horario?: string;
  aberto?: boolean;
  taxaEntrega?: number;
  aceitaMesa?: boolean;
  aceitaRetirada?: boolean;
  aceitaEntrega?: boolean;
  mensagemBoasVindas?: string;
  logo?: string | null;
  capa?: string | null;
  senhaAtual?: string;
  novaSenha?: string;
}

export async function PUT(request: Request) {
  if (!(await estaAutenticadoAdmin())) {
    return NextResponse.json({ erro: "Não autorizado." }, { status: 401 });
  }

  const body = (await request.json().catch(() => null)) as AtualizarEstabelecimentoBody | null;
  if (!body) {
    return NextResponse.json({ erro: "Dados inválidos." }, { status: 400 });
  }

  const dadosAtualizacao: Record<string, unknown> = {};

  if (typeof body.nome === "string" && body.nome.trim()) dadosAtualizacao.nome = body.nome.trim();
  if (typeof body.subtitulo === "string") dadosAtualizacao.subtitulo = body.subtitulo.trim();
  if (typeof body.categoria === "string" && body.categoria.trim()) dadosAtualizacao.categoria = body.categoria.trim();
  if (typeof body.whatsapp === "string") dadosAtualizacao.whatsapp = normalizarWhatsapp(body.whatsapp);
  if (typeof body.endereco === "string") dadosAtualizacao.endereco = body.endereco.trim();
  if (typeof body.horario === "string") dadosAtualizacao.horario = body.horario.trim();
  if (typeof body.aberto === "boolean") dadosAtualizacao.aberto = body.aberto;
  if (typeof body.taxaEntrega === "number" && Number.isFinite(body.taxaEntrega) && body.taxaEntrega >= 0) {
    dadosAtualizacao.taxaEntrega = body.taxaEntrega;
  }
  if (typeof body.aceitaMesa === "boolean") dadosAtualizacao.aceitaMesa = body.aceitaMesa;
  if (typeof body.aceitaRetirada === "boolean") dadosAtualizacao.aceitaRetirada = body.aceitaRetirada;
  if (typeof body.aceitaEntrega === "boolean") dadosAtualizacao.aceitaEntrega = body.aceitaEntrega;
  if (typeof body.mensagemBoasVindas === "string") dadosAtualizacao.mensagemBoasVindas = body.mensagemBoasVindas.trim();
  if (body.logo !== undefined) dadosAtualizacao.logo = body.logo;
  if (body.capa !== undefined) dadosAtualizacao.capa = body.capa;

  if (body.novaSenha?.trim()) {
    const novaSenha = body.novaSenha.trim();
    if (novaSenha.length < 4) {
      return NextResponse.json({ erro: "A nova senha deve ter pelo menos 4 caracteres." }, { status: 400 });
    }
    const atual = await prisma.estabelecimento.findUnique({
      where: { id: "principal" },
      select: { senhaAdminHash: true },
    });
    if (!atual || !body.senhaAtual || !verificarSenha(body.senhaAtual, atual.senhaAdminHash)) {
      return NextResponse.json({ erro: "Senha atual incorreta." }, { status: 400 });
    }
    dadosAtualizacao.senhaAdminHash = hashSenha(novaSenha);
  }

  await prisma.estabelecimento.update({
    where: { id: "principal" },
    data: dadosAtualizacao,
  });

  const atualizado = await buscarEstabelecimentoPublico();
  return NextResponse.json(atualizado);
}
