"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { ArrowLeft, Lock } from "lucide-react";
import { estiloCampo, estiloRotulo } from "@/components/ui";
import { definirLogadoAdmin, obterSenhaAdmin } from "@/lib/storage";

/* eslint-disable @next/next/no-img-element -- logo local */

export function LoginAdmin({ nomeEstabelecimento, onSucesso }: { nomeEstabelecimento: string; onSucesso: () => void }) {
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState<string | null>(null);

  const enviar = (e: FormEvent) => {
    e.preventDefault();
    if (!senha.trim()) {
      setErro("Informe a senha do painel.");
      return;
    }
    if (senha.trim() !== obterSenhaAdmin()) {
      setErro("Senha incorreta. (Padrão inicial: admin123)");
      return;
    }
    definirLogadoAdmin(true);
    setErro(null);
    onSucesso();
  };

  return (
    <main className="cd-fundo-natural grid min-h-dvh place-items-center p-4">
      <div className="w-full max-w-sm rounded-3xl border border-[#FFD21A]/25 bg-[#FFFDFA] p-6 shadow-[0_24px_60px_-16px_rgba(21,61,19,0.45)]">
        <div className="flex items-center gap-3.5">
          <img
            src="/goodplate.png"
            alt="Good Plate"
            className="h-14 w-14 shrink-0 rounded-full object-cover shadow-sm ring-1 ring-[#E7E1CF]"
          />
          <div className="min-w-0">
            <p className="font-display truncate text-xl font-bold text-[#153D13]">{nomeEstabelecimento}</p>
            <p className="text-xs text-[#5A6557]">Painel do estabelecimento · Cardápio Digital</p>
          </div>
        </div>

        <form onSubmit={enviar} className="mt-6 space-y-4">
          <div>
            <label htmlFor="senha-admin" className={estiloRotulo}>
              Senha de acesso
            </label>
            <input
              id="senha-admin"
              type="password"
              autoFocus
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
              placeholder="Digite sua senha (padrão: admin123)"
              className={estiloCampo}
            />
          </div>

          {erro && (
            <p className="rounded-xl border border-[#C93B2B]/25 bg-[#C93B2B]/10 px-3 py-2 text-xs font-medium text-[#C93B2B]">
              {erro}
            </p>
          )}

          <button
            type="submit"
            className="cd-cta-gradiente flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-extrabold text-[#153D13]"
          >
            <Lock size={15} />
            Entrar no painel
          </button>
        </form>

        <div className="mt-5 border-t border-[#E7E1CF] pt-4 text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#56851F] hover:text-[#153D13] hover:underline"
          >
            <ArrowLeft size={13} />
            Voltar para o cardápio público
          </Link>
        </div>
      </div>
    </main>
  );
}
