import { CardapioCliente } from "@/components/CardapioCliente";
import { buscarCardapioPublico } from "@/lib/cardapio-query";

export const dynamic = "force-dynamic";

export default async function HomePage({ searchParams }: { searchParams: Promise<{ mesa?: string }> }) {
  const [dados, params] = await Promise.all([buscarCardapioPublico(), searchParams]);

  if (!dados) {
    return (
      <main className="grid min-h-dvh place-items-center bg-[#FAF9F5] p-6 text-center">
        <div className="max-w-sm rounded-2xl border border-[#E8E3DF] bg-white p-6">
          <p className="font-display text-xl font-semibold text-[#76152F]">Cardápio Digital</p>
          <p className="mt-2 text-sm text-[#66615F]">
            O cardápio ainda não foi inicializado. Execute{" "}
            <code className="rounded bg-[#FAF9F5] px-1.5 py-0.5">npm run setup</code> no terminal.
          </p>
        </div>
      </main>
    );
  }

  return <CardapioCliente dados={dados} mesaInicial={params.mesa} />;
}
