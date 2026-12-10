"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ExternalLink, LogOut, /* QrCode, */ Settings, UtensilsCrossed } from "lucide-react";
import { AbaCardapio } from "@/components/admin/AbaCardapio";
import { AbaConfiguracoes } from "@/components/admin/AbaConfiguracoes";
// import { AbaQrCode } from "@/components/admin/AbaQrCode";
import { LoginAdmin } from "@/components/admin/LoginAdmin";
import { CARDAPIO_INICIAL } from "@/data/cardapio-inicial";
import {
  definirLogadoAdmin,
  estaLogadoAdmin,
  lerCardapioLocal,
  restaurarCardapioPadrao,
  salvarCardapioLocal,
} from "@/lib/storage";
import type { CardapioPublicoDTO, CategoriaDTO, EstabelecimentoPublico } from "@/types/cardapio";

/* eslint-disable @next/next/no-img-element -- logo local */

type Aba = "cardapio" | /* "qrcode" | */ "configuracoes";

export function PainelAdmin() {
  const [hidratado, setHidratado] = useState(false);
  const [autenticado, setAutenticado] = useState(false);
  const [aba, setAba] = useState<Aba>("cardapio");
  const [dados, setDados] = useState<CardapioPublicoDTO>(CARDAPIO_INICIAL);

  useEffect(() => {
    let ativo = true;
    void Promise.resolve().then(() => {
      if (!ativo) return;
      setDados(lerCardapioLocal());
      setAutenticado(estaLogadoAdmin());
      setHidratado(true);
    });
    return () => {
      ativo = false;
    };
  }, []);

  const atualizarDados = (novo: CardapioPublicoDTO) => {
    setDados(novo);
    salvarCardapioLocal(novo);
  };

  const atualizarCategorias = (categorias: CategoriaDTO[]) => {
    atualizarDados({ ...dados, categorias });
  };

  const atualizarEstabelecimento = (estabelecimento: EstabelecimentoPublico) => {
    atualizarDados({ ...dados, estabelecimento });
  };

  const restaurarPadrao = () => {
    const padrao = restaurarCardapioPadrao();
    setDados(padrao);
  };

  const sair = () => {
    definirLogadoAdmin(false);
    setAutenticado(false);
  };

  if (!hidratado) {
    return (
      <div className="grid min-h-dvh place-items-center bg-[#F9F6EC]">
        <span className="inline-block h-6 w-6 animate-spin rounded-full border-2 border-[#56851F]/25 border-t-[#153D13]" />
      </div>
    );
  }

  if (!autenticado) {
    return (
      <LoginAdmin
        nomeEstabelecimento={dados.estabelecimento.nome}
        onSucesso={() => {
          setAutenticado(true);
        }}
      />
    );
  }

  const { estabelecimento, categorias } = dados;

  return (
    <div className="min-h-dvh bg-[#F9F6EC]">
      <header className="sticky top-0 z-30 border-b border-[#E7E1CF] bg-[#FFFDFA]/95 backdrop-blur">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <div className="flex items-center gap-3">
            <img
              src={estabelecimento.logo || "/goodplate.png"}
              alt={estabelecimento.nome}
              className="h-10 w-10 rounded-full object-cover shadow-sm ring-1 ring-[#E7E1CF]"
            />
            <div>
              <p className="font-display text-lg font-bold leading-tight text-[#153D13]">{estabelecimento.nome}</p>
              <p className="text-[11px] text-[#5A6557]">Painel do Estabelecimento · Cardápio Digital</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span
              className={
                "hidden items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold sm:inline-flex " +
                (estabelecimento.aberto ? "bg-[#56851F]/12 text-[#153D13]" : "bg-[#C93B2B]/10 text-[#C93B2B]")
              }
            >
              <span
                className={"h-1.5 w-1.5 rounded-full " + (estabelecimento.aberto ? "bg-[#56851F]" : "bg-[#C93B2B]")}
              />
              {estabelecimento.aberto ? "Aberto" : "Fechado"}
            </span>
            <Link
              href="/"
              target="_blank"
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#E7E1CF] bg-[#FFFDFA] px-3 py-2 text-xs font-semibold text-[#263024] transition-colors hover:border-[#56851F]/50 hover:text-[#153D13]"
            >
              Ver cardápio
              <ExternalLink size={13} />
            </Link>
            <button
              type="button"
              onClick={sair}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#E7E1CF] px-3 py-2 text-xs font-semibold text-[#5A6557] transition-colors hover:border-[#C93B2B]/35 hover:text-[#C93B2B]"
            >
              <LogOut size={13} />
              Sair
            </button>
          </div>
        </div>

        <div className="mx-auto flex max-w-5xl gap-1 px-4">
          {[
            { id: "cardapio" as const, label: "Cardápio", Icone: UtensilsCrossed },
            // { id: "qrcode" as const, label: "QR Codes", Icone: QrCode },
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
                  (ativa ? "border-[#56851F] text-[#153D13]" : "border-transparent text-[#5A6557] hover:text-[#263024]")
                }
              >
                <Icone size={15} className={ativa ? "text-[#56851F]" : ""} />
                {label}
              </button>
            );
          })}
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-6">
        {aba === "cardapio" && <AbaCardapio categorias={categorias} onAtualizarCategorias={atualizarCategorias} />}
        {/* {aba === "qrcode" && <AbaQrCode estabelecimento={estabelecimento} />} */}
        {aba === "configuracoes" && (
          <AbaConfiguracoes
            key={estabelecimento.nome + String(estabelecimento.aberto)}
            estabelecimento={estabelecimento}
            onSalvarEstabelecimento={atualizarEstabelecimento}
            onRestaurarPadrao={restaurarPadrao}
          />
        )}
      </main>
    </div>
  );
}
