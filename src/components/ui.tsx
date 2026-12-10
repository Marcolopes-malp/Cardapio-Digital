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
  "mt-1.5 w-full rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-2.5 text-sm text-[#0F172A] outline-none transition-all placeholder:text-[#94A3B8] focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15";

export const estiloRotulo = "block text-[11px] font-semibold uppercase tracking-[0.08em] text-[#64748B]";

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
      <span className="inline-flex items-center gap-1 rounded-full bg-[#FEF3C7] px-2 py-0.5 text-[10px] font-semibold text-[#B45309]">
        <Star size={9} strokeWidth={2.5} className="fill-current" />
        Mais pedido
      </span>
    );
  }
  if (tag === "Promoção") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-[#E11D48] px-2 py-0.5 text-[10px] font-semibold text-white">
        <BadgePercent size={10} strokeWidth={2.5} />
        Promoção
      </span>
    );
  }
  if (tag === "Novidade") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-[#EFF6FF] px-2 py-0.5 text-[10px] font-semibold text-[#2563EB] ring-1 ring-[#BFDBFE]">
        <Sparkles size={9} strokeWidth={2.5} />
        Novidade
      </span>
    );
  }
  if (tag === "Vegetariano") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-[#ECFDF5] px-2 py-0.5 text-[10px] font-semibold text-[#059669]">
        <Leaf size={9} strokeWidth={2.5} />
        Vegetariano
      </span>
    );
  }
  if (tag === "Picante") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-[#FFF7ED] px-2 py-0.5 text-[10px] font-semibold text-[#C2410C]">
        <Flame size={9} strokeWidth={2.5} />
        Picante
      </span>
    );
  }
  return (
    <span className="inline-flex items-center rounded-full bg-[#F1F5F9] px-2 py-0.5 text-[10px] font-semibold text-[#475569]">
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
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#0F172A]/45 backdrop-blur-[2px]"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onFechar();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={titulo}
        className="cd-rise w-full max-w-[460px] rounded-t-3xl bg-white shadow-[0_-12px_45px_rgba(15,23,42,0.18)]"
      >
        <div className="flex justify-center pt-3">
          <span className="h-1 w-10 rounded-full bg-[#CBD5E1]" />
        </div>
        <div className="flex items-center justify-between px-5 pb-2 pt-2.5">
          <h2 className="font-display pr-3 text-lg font-bold text-[#0F172A]">{titulo}</h2>
          <button
            type="button"
            onClick={onFechar}
            aria-label="Fechar"
            className="-mr-1.5 rounded-xl p-1.5 text-[#64748B] transition-colors hover:bg-[#F1F5F9] hover:text-[#0F172A]"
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
