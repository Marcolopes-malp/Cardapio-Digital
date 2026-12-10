import { Suspense } from "react";
import { CardapioCliente } from "@/components/CardapioCliente";
import { CARDAPIO_INICIAL } from "@/data/cardapio-inicial";

export default function HomePage() {
  return (
    <Suspense fallback={null}>
      <CardapioCliente dadosIniciais={CARDAPIO_INICIAL} />
    </Suspense>
  );
}
