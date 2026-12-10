"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ExternalLink, LogOut, QrCode, Settings, UtensilsCrossed } from "lucide-react";
import { AbaCardapio } from "@/components/admin/AbaCardapio";
import { AbaConfiguracoes } from "@/components/admin/AbaConfiguracoes";
import { AbaQrCode } from "@/components/admin/AbaQrCode";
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

type Aba = "cardapio" | "qrcode" | "configuracoes";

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
      <div className="grid min-h-dvh place-items-center bg-[#FAF9F5]">
        <span className="inline-block h-6 w-6 animate-spin rounded-full border-2 border-[#76152F]/25 border-t-[#76152F]" />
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
    <div className="min-h-dvh bg-[#FAF9F5]">
      <header className="sticky top-0 z-30 border-b border-[#E8E3DF] bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <div className="flex items-center gap-3">
            <img
              src={estabelecimento.logo || "/logo.svg"}
              alt="Cardápio Digital"
              className="h-8 w-8 rounded-lg object-cover"
            />
            <div>
              <p className="font-display text-lg font-semibold leading-tight text-[#76152F]">{estabelecimento.nome}</p>
              <p className="text-[11px] text-[#66615F]">Painel do Estabelecimento · Cardápio Digital</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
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
        {aba === "cardapio" && <AbaCardapio categorias={categorias} onAtualizarCategorias={atualizarCategorias} />}
        {aba === "qrcode" && <AbaQrCode estabelecimento={estabelecimento} />}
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
