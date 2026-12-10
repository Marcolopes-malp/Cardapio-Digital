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
  "mt-1.5 w-full rounded-xl border border-[#E7E1CF] bg-[#FFFDFA] px-3.5 py-2.5 text-sm text-[#263024] outline-none transition-all placeholder:text-[#8B9488] focus:border-[#56851F] focus:ring-2 focus:ring-[#56851F]/18";

export const estiloRotulo = "block text-[11px] font-semibold uppercase tracking-[0.08em] text-[#5A6557]";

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
      <span className="inline-flex items-center gap-1 rounded-full bg-[#FFD21A] px-2 py-0.5 text-[10px] font-bold text-[#153D13]">
        <Star size={9} strokeWidth={2.5} className="fill-current" />
        Mais pedido
      </span>
    );
  }
  if (tag === "Promoção") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-[#C93B2B] px-2 py-0.5 text-[10px] font-semibold text-[#FFFDFA]">
        <BadgePercent size={10} strokeWidth={2.5} />
        Promoção
      </span>
    );
  }
  if (tag === "Novidade") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-[#FFF6DF] px-2 py-0.5 text-[10px] font-semibold text-[#153D13] ring-1 ring-[#FFD21A]/70">
        <Sparkles size={9} strokeWidth={2.5} />
        Novidade
      </span>
    );
  }
  if (tag === "Vegetariano") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-[#56851F]/12 px-2 py-0.5 text-[10px] font-semibold text-[#153D13]">
        <Leaf size={9} strokeWidth={2.5} className="text-[#56851F]" />
        Vegetariano
      </span>
    );
  }
  if (tag === "Picante") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-[#FFF6DF] px-2 py-0.5 text-[10px] font-semibold text-[#B44A18]">
        <Flame size={9} strokeWidth={2.5} />
        Picante
      </span>
    );
  }
  return (
    <span className="inline-flex items-center rounded-full bg-[#FFF6DF] px-2 py-0.5 text-[10px] font-semibold text-[#5A6557]">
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
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#153D13]/45 backdrop-blur-[2px]"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onFechar();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={titulo}
        className="cd-rise w-full max-w-[460px] rounded-t-3xl bg-[#FFFDFA] shadow-[0_-12px_45px_rgba(21,61,19,0.2)]"
      >
        <div className="flex justify-center pt-3">
          <span className="h-1 w-10 rounded-full bg-[#D8D1BE]" />
        </div>
        <div className="flex items-center justify-between px-5 pb-2 pt-2.5">
          <h2 className="font-display pr-3 text-lg font-bold text-[#153D13]">{titulo}</h2>
          <button
            type="button"
            onClick={onFechar}
            aria-label="Fechar"
            className="-mr-1.5 rounded-xl p-1.5 text-[#5A6557] transition-colors hover:bg-[#FFF6DF] hover:text-[#153D13]"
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
