import { PainelAdmin } from "@/components/admin/PainelAdmin";
import { estaAutenticadoAdmin } from "@/lib/auth";
import { buscarCategoriasComProdutos, buscarEstabelecimentoPublico } from "@/lib/cardapio-query";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const [autenticado, estabelecimento] = await Promise.all([estaAutenticadoAdmin(), buscarEstabelecimentoPublico()]);

  const categorias = autenticado ? await buscarCategoriasComProdutos(true) : [];

  return (
    <PainelAdmin
      autenticadoInicial={autenticado}
      nomeInicial={estabelecimento?.nome ?? "Cardápio Digital"}
      estabelecimentoInicial={autenticado ? estabelecimento : null}
      categoriasIniciais={categorias}
    />
  );
}
