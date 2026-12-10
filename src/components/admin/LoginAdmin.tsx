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
    <main className="cd-fundo-azul grid min-h-dvh place-items-center p-4">
      <div className="w-full max-w-sm rounded-3xl border border-white/25 bg-white p-6 shadow-[0_24px_60px_-16px_rgba(15,23,42,0.35)]">
        <div className="flex items-center gap-3">
          <img src="/logo.svg" alt="Cardápio Digital" className="h-10 w-10 rounded-xl shadow-sm" />
          <div className="min-w-0">
            <p className="font-display truncate text-xl font-bold text-[#0F172A]">{nomeEstabelecimento}</p>
            <p className="text-xs text-[#64748B]">Painel do estabelecimento · Cardápio Digital</p>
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
            <p className="rounded-xl border border-[#FECDD3] bg-[#FFF1F2] px-3 py-2 text-xs font-medium text-[#E11D48]">
              {erro}
            </p>
          )}

          <button
            type="submit"
            className="cd-cta-gradiente flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-bold text-white"
          >
            <Lock size={15} />
            Entrar no painel
          </button>
        </form>

        <div className="mt-5 border-t border-[#E2E8F0] pt-4 text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2563EB] hover:underline"
          >
            <ArrowLeft size={13} />
            Voltar para o cardápio público
          </Link>
        </div>
      </div>
    </main>
  );
}
