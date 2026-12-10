"use client";

import { useEffect, type ReactNode } from "react";
import { createPortal } from "react-dom";
import {
  BadgePercent,
  CakeSlice,
  Coffee,
  Flame,
  LayoutGrid,
  Leaf,
  Martini,
  Pizza,
  Sandwich,
  Soup,
  Sparkles,
  Star,
  UtensilsCrossed,
  X,
  type LucideIcon,
} from "lucide-react";
import type { ProdutoTag } from "@/types/cardapio";

export const estiloCampo =
  "mt-1.5 w-full rounded-xl border border-[#E8E3DF] bg-white px-3 py-2.5 text-sm text-[#171717] outline-none transition-colors placeholder:text-[#66615F]/50 focus:border-[#76152F]/60";

export const estiloRotulo = "block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#66615F]";

const MAPA_ICONES: Record<string, LucideIcon> = {
  tudo: LayoutGrid,
  combos: BadgePercent,
  entradas: Soup,
  pizzas: Pizza,
  massas: UtensilsCrossed,
  bebidas: Martini,
  sobremesas: CakeSlice,
  pratos: UtensilsCrossed,
  carnes: Flame,
  lanches: Sandwich,
  cafes: Coffee,
};

export function iconeCategoria(id: string): LucideIcon {
  return MAPA_ICONES[id] ?? UtensilsCrossed;
}

export function TagProduto({ tag }: { tag: ProdutoTag }) {
  if (tag === "Mais pedido") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-[#D6A51D]/15 px-2 py-0.5 text-[10px] font-semibold text-[#8F6E10]">
        <Star size={9} strokeWidth={2.5} className="fill-current" />
        Mais pedido
      </span>
    );
  }
  if (tag === "Promoção") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-[#B42318] px-2 py-0.5 text-[10px] font-semibold text-white">
        <BadgePercent size={10} strokeWidth={2.5} />
        Promoção
      </span>
    );
  }
  if (tag === "Novidade") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-[#76152F]/10 px-2 py-0.5 text-[10px] font-semibold text-[#76152F]">
        <Sparkles size={9} strokeWidth={2.5} />
        Novidade
      </span>
    );
  }
  if (tag === "Vegetariano") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-[#16856A]/10 px-2 py-0.5 text-[10px] font-semibold text-[#16856A]">
        <Leaf size={9} strokeWidth={2.5} />
        Vegetariano
      </span>
    );
  }
  if (tag === "Picante") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-[#D9531E]/12 px-2 py-0.5 text-[10px] font-semibold text-[#B43C10]">
        <Flame size={9} strokeWidth={2.5} />
        Picante
      </span>
    );
  }
  return (
    <span className="inline-flex items-center rounded-full bg-[#66615F]/10 px-2 py-0.5 text-[10px] font-semibold text-[#66615F]">
      {tag}
    </span>
  );
}

export function Sheet({
  aberto,
  onFechar,
  titulo,
  children,
}: {
  aberto: boolean;
  onFechar: () => void;
  titulo: string;
  children: ReactNode;
}) {
  useEffect(() => {
    if (!aberto) return;
    const aoTeclar = (e: KeyboardEvent) => {
      if (e.key === "Escape") onFechar();
    };
    document.addEventListener("keydown", aoTeclar);
    const overflowAnterior = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", aoTeclar);
      document.body.style.overflow = overflowAnterior;
    };
  }, [aberto, onFechar]);

  if (!aberto || typeof document === "undefined") return null;

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#171717]/50 backdrop-blur-[1px]"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onFechar();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={titulo}
        className="cd-rise w-full max-w-[460px] rounded-t-2xl bg-white shadow-[0_-8px_40px_rgba(23,23,23,0.2)]"
      >
        <div className="flex justify-center pt-2.5">
          <span className="h-1 w-9 rounded-full bg-[#66615F]/25" />
        </div>
        <div className="flex items-center justify-between px-5 pb-2 pt-2">
          <h2 className="font-display pr-3 text-lg font-semibold text-[#171717]">{titulo}</h2>
          <button
            type="button"
            onClick={onFechar}
            aria-label="Fechar"
            className="-mr-1.5 rounded-lg p-1.5 text-[#66615F] transition-colors hover:bg-[#66615F]/10"
          >
            <X size={18} strokeWidth={2} />
          </button>
        </div>
        <div className="max-h-[78dvh] overflow-y-auto px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
          {children}
        </div>
      </div>
    </div>,
    document.body,
  );
}
