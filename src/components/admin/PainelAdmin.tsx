"use client";

import { useCallback, useState } from "react";
import Link from "next/link";
import { ExternalLink, LogOut, QrCode, Settings, UtensilsCrossed } from "lucide-react";
import { AbaCardapio } from "@/components/admin/AbaCardapio";
import { AbaConfiguracoes } from "@/components/admin/AbaConfiguracoes";
import { AbaQrCode } from "@/components/admin/AbaQrCode";
import { LoginAdmin } from "@/components/admin/LoginAdmin";
import type { CategoriaDTO, EstabelecimentoPublico } from "@/types/cardapio";

/* eslint-disable @next/next/no-img-element -- logo local */

type Aba = "cardapio" | "qrcode" | "configuracoes";

export function PainelAdmin({
  autenticadoInicial,
  nomeInicial,
  estabelecimentoInicial,
  categoriasIniciais,
}: {
  autenticadoInicial: boolean;
  nomeInicial: string;
  estabelecimentoInicial: EstabelecimentoPublico | null;
  categoriasIniciais: CategoriaDTO[];
}) {
  const [autenticado, setAutenticado] = useState(autenticadoInicial);
  const [aba, setAba] = useState<Aba>("cardapio");
  const [estabelecimento, setEstabelecimento] = useState<EstabelecimentoPublico | null>(estabelecimentoInicial);
  const [categorias, setCategorias] = useState<CategoriaDTO[]>(categoriasIniciais);
  const [carregando, setCarregando] = useState(false);

  const carregar = useCallback(async () => {
    setCarregando(true);
    try {
      const res = await fetch("/api/admin/cardapio", { cache: "no-store" });
      if (res.status === 401) {
        setAutenticado(false);
        return;
      }
      if (res.ok) {
        const dados = (await res.json()) as {
          estabelecimento: EstabelecimentoPublico;
          categorias: CategoriaDTO[];
        };
        setEstabelecimento(dados.estabelecimento);
        setCategorias(dados.categorias);
      }
    } finally {
      setCarregando(false);
    }
  }, []);

  const sair = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setAutenticado(false);
    setEstabelecimento(null);
  };

  if (!autenticado) {
    return (
      <LoginAdmin
        nomeEstabelecimento={nomeInicial}
        onSucesso={() => {
          setAutenticado(true);
          void carregar();
        }}
      />
    );
  }

  return (
    <div className="min-h-dvh bg-[#FAF9F5]">
      {/* Cabeçalho do painel */}
      <header className="sticky top-0 z-30 border-b border-[#E8E3DF] bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <div className="flex items-center gap-3">
            <img
              src={estabelecimento?.logo || "/logo.svg"}
              alt="Cardápio Digital"
              className="h-8 w-8 rounded-lg object-cover"
            />
            <div>
              <p className="font-display text-lg font-semibold leading-tight text-[#76152F]">
                {estabelecimento?.nome ?? nomeInicial}
              </p>
              <p className="text-[11px] text-[#66615F]">Painel do Estabelecimento · Cardápio Digital</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {estabelecimento && (
              <span
                className={
                  "hidden items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold sm:inline-flex " +
                  (estabelecimento.aberto ? "bg-[#16856A]/10 text-[#16856A]" : "bg-[#B42318]/10 text-[#B42318]")
                }
              >
                <span
                  className={"h-1.5 w-1.5 rounded-full " + (estabelecimento.aberto ? "bg-[#16856A]" : "bg-[#B42318]")}
                />
                {estabelecimento.aberto ? "Aberto" : "Fechado"}
              </span>
            )}
            <Link
              href="/"
              target="_blank"
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#E8E3DF] bg-white px-3 py-2 text-xs font-semibold text-[#171717] hover:border-[#76152F]/40 hover:text-[#76152F]"
            >
              Ver cardápio
              <ExternalLink size={13} />
            </Link>
            <button
              type="button"
              onClick={sair}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#E8E3DF] px-3 py-2 text-xs font-semibold text-[#66615F] hover:text-[#B42318]"
            >
              <LogOut size={13} />
              Sair
            </button>
          </div>
        </div>

        {/* Abas */}
        <div className="mx-auto flex max-w-5xl gap-1 px-4">
          {[
            { id: "cardapio" as const, label: "Cardápio", Icone: UtensilsCrossed },
            { id: "qrcode" as const, label: "QR Codes", Icone: QrCode },
            { id: "configuracoes" as const, label: "Configurações", Icone: Settings },
          ].map(({ id, label, Icone }) => {
            const ativa = aba === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setAba(id)}
                className={
                  "inline-flex items-center gap-2 border-b-2 px-4 py-2.5 text-xs font-semibold transition-colors " +
                  (ativa ? "border-[#76152F] text-[#76152F]" : "border-transparent text-[#66615F] hover:text-[#171717]")
                }
              >
                <Icone size={15} />
                {label}
              </button>
            );
          })}
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-6">
        {carregando || !estabelecimento ? (
          <div className="grid place-items-center py-20">
            <span className="inline-block h-6 w-6 animate-spin rounded-full border-2 border-[#76152F]/25 border-t-[#76152F]" />
          </div>
        ) : (
          <>
            {aba === "cardapio" && <AbaCardapio categorias={categorias} onRecarregar={carregar} />}
            {aba === "qrcode" && <AbaQrCode estabelecimento={estabelecimento} />}
            {aba === "configuracoes" && <AbaConfiguracoes estabelecimento={estabelecimento} onSalvo={carregar} />}
          </>
        )}
      </main>
    </div>
  );
}
