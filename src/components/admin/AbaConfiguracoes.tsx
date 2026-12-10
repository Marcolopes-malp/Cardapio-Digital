"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import { Check, Lock, RotateCcw, Save, Upload, X } from "lucide-react";
import { estiloCampo, estiloRotulo } from "@/components/ui";
import { normalizarWhatsapp } from "@/lib/format";
import { lerImagemComprimida, obterSenhaAdmin, salvarSenhaAdmin } from "@/lib/storage";
import type { EstabelecimentoPublico } from "@/types/cardapio";

/* eslint-disable @next/next/no-img-element -- preview de capa e logo */

const CATEGORIAS_COMERCIO = [
  "Alimentação Saudável / Fitness",
  "Pizzaria",
  "Hamburgueria",
  "Restaurante",
  "Lanchonete",
  "Cafeteria",
  "Padaria",
  "Doceria",
  "Sorveteria",
  "Bar & Petiscaria",
  "Comida Japonesa",
];

export function AbaConfiguracoes({
  estabelecimento,
  onSalvarEstabelecimento,
  onRestaurarPadrao,
}: {
  estabelecimento: EstabelecimentoPublico;
  onSalvarEstabelecimento: (atualizado: EstabelecimentoPublico) => void;
  onRestaurarPadrao: () => void;
}) {
  const [nome, setNome] = useState(estabelecimento.nome);
  const [subtitulo, setSubtitulo] = useState(estabelecimento.subtitulo);
  const [categoria, setCategoria] = useState(estabelecimento.categoria);
  const [whatsapp, setWhatsapp] = useState(estabelecimento.whatsapp);
  const [endereco, setEndereco] = useState(estabelecimento.endereco);
  const [horario, setHorario] = useState(estabelecimento.horario);
  const [mensagemBoasVindas, setMensagemBoasVindas] = useState(estabelecimento.mensagemBoasVindas);
  const [aberto, setAberto] = useState(estabelecimento.aberto);
  const [aceitaMesa, setAceitaMesa] = useState(estabelecimento.aceitaMesa);
  const [aceitaRetirada, setAceitaRetirada] = useState(estabelecimento.aceitaRetirada);
  const [aceitaEntrega, setAceitaEntrega] = useState(estabelecimento.aceitaEntrega);
  const [taxaEntrega, setTaxaEntrega] = useState(String(estabelecimento.taxaEntrega));
  const [capa, setCapa] = useState<string | null>(estabelecimento.capa);
  const [logo, setLogo] = useState<string | null>(estabelecimento.logo);

  const [senhaAtual, setSenhaAtual] = useState("");
  const [novaSenha, setNovaSenha] = useState("");

  const [sucesso, setSucesso] = useState<string | null>(null);
  const [erro, setErro] = useState<string | null>(null);

  const carregarImagem = async (e: ChangeEvent<HTMLInputElement>, destino: "capa" | "logo") => {
    const arquivo = e.target.files?.[0];
    if (!arquivo) return;
    setErro(null);
    try {
      const dataUrl = await lerImagemComprimida(arquivo, destino === "capa" ? 960 : 320);
      if (destino === "capa") setCapa(dataUrl);
      else setLogo(dataUrl);
    } catch {
      setErro("Não foi possível carregar a imagem.");
    }
  };

  const salvar = (e: FormEvent) => {
    e.preventDefault();
    setErro(null);
    setSucesso(null);

    if (!nome.trim()) {
      setErro("Informe o nome do comércio.");
      return;
    }

    if (novaSenha.trim()) {
      if (novaSenha.trim().length < 4) {
        setErro("A nova senha deve ter pelo menos 4 caracteres.");
        return;
      }
      if (senhaAtual !== obterSenhaAdmin()) {
        setErro("Senha atual incorreta.");
        return;
      }
      salvarSenhaAdmin(novaSenha.trim());
    }

    onSalvarEstabelecimento({
      ...estabelecimento,
      nome: nome.trim(),
      subtitulo: subtitulo.trim(),
      categoria,
      whatsapp: normalizarWhatsapp(whatsapp),
      endereco: endereco.trim(),
      horario: horario.trim(),
      mensagemBoasVindas: mensagemBoasVindas.trim(),
      aberto,
      aceitaMesa,
      aceitaRetirada,
      aceitaEntrega,
      taxaEntrega: Math.max(0, Number(taxaEntrega.replace(",", ".")) || 0),
      capa,
      logo,
    });

    setSenhaAtual("");
    setNovaSenha("");
    setSucesso("Configurações salvas com sucesso!");
    setTimeout(() => setSucesso(null), 3000);
  };

  return (
    <form onSubmit={salvar} className="space-y-6">
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#E7E1CF] bg-[#FFFDFA] p-5 shadow-xs">
        <div>
          <h3 className="font-display text-lg font-bold text-[#153D13]">Status do recebimento de pedidos</h3>
          <p className="mt-0.5 text-xs text-[#5A6557]">
            Quando fechado, o cliente continua vendo o cardápio, mas o botão de enviar pedido fica bloqueado.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setAberto((v) => !v)}
          className={
            "rounded-full px-4 py-2 text-xs font-bold transition-colors " +
            (aberto ? "bg-[#56851F] text-[#FFFDFA]" : "bg-[#C93B2B] text-[#FFFDFA]")
          }
        >
          {aberto ? "● Aberto agora" : "● Fechado agora"}
        </button>
      </section>

      <section className="space-y-4 rounded-2xl border border-[#E7E1CF] bg-[#FFFDFA] p-5 shadow-xs">
        <h3 className="font-display text-lg font-bold text-[#153D13]">Dados do estabelecimento</h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="cfg-nome" className={estiloRotulo}>
              Nome do comércio *
            </label>
            <input id="cfg-nome" value={nome} onChange={(e) => setNome(e.target.value)} className={estiloCampo} />
          </div>
          <div>
            <label htmlFor="cfg-subtitulo" className={estiloRotulo}>
              Subtítulo / Slogan
            </label>
            <input
              id="cfg-subtitulo"
              value={subtitulo}
              onChange={(e) => setSubtitulo(e.target.value)}
              placeholder="Ex.: Cozinha Saudável & Artesanal"
              className={estiloCampo}
            />
          </div>
          <div>
            <label htmlFor="cfg-cat" className={estiloRotulo}>
              Segmento
            </label>
            <select
              id="cfg-cat"
              value={categoria}
              onChange={(e) => setCategoria(e.target.value)}
              className={estiloCampo}
            >
              {CATEGORIAS_COMERCIO.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="cfg-wpp" className={estiloRotulo}>
              WhatsApp para receber pedidos (com DDD) *
            </label>
            <input
              id="cfg-wpp"
              value={whatsapp}
              onChange={(e) => setWhatsapp(e.target.value)}
              placeholder="Ex.: 5511999999999"
              className={estiloCampo}
            />
          </div>
          <div>
            <label htmlFor="cfg-horario" className={estiloRotulo}>
              Horário de funcionamento
            </label>
            <input
              id="cfg-horario"
              value={horario}
              onChange={(e) => setHorario(e.target.value)}
              placeholder="Ex.: Segunda a Sábado · 11h às 22h"
              className={estiloCampo}
            />
          </div>
          <div>
            <label htmlFor="cfg-endereco" className={estiloRotulo}>
              Endereço
            </label>
            <input
              id="cfg-endereco"
              value={endereco}
              onChange={(e) => setEndereco(e.target.value)}
              placeholder="Rua, número e bairro"
              className={estiloCampo}
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="cfg-msg" className={estiloRotulo}>
              Aviso de boas-vindas no topo do cardápio
            </label>
            <input
              id="cfg-msg"
              value={mensagemBoasVindas}
              onChange={(e) => setMensagemBoasVindas(e.target.value)}
              placeholder="Ex.: Peça direto pelo cardápio e finalize no WhatsApp!"
              className={estiloCampo}
            />
          </div>
        </div>

        <div className="grid gap-4 border-t border-[#E7E1CF] pt-4 sm:grid-cols-2">
          <div>
            <span className={estiloRotulo}>Foto de capa (banner)</span>
            <div className="mt-2 flex items-center gap-3">
              {capa ? (
                <div className="relative">
                  <img src={capa} alt="Capa" className="h-16 w-28 rounded-xl object-cover ring-1 ring-[#E7E1CF]" />
                  <button
                    type="button"
                    onClick={() => setCapa(null)}
                    className="absolute -right-1.5 -top-1.5 rounded-full bg-[#C93B2B] p-1 text-white"
                  >
                    <X size={10} />
                  </button>
                </div>
              ) : (
                <div className="grid h-16 w-28 place-items-center rounded-xl border border-dashed border-[#C9C2B0] text-[11px] text-[#5A6557]">
                  Sem capa
                </div>
              )}
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#E7E1CF] px-3 py-2 text-xs font-semibold hover:border-[#56851F]/50">
                <Upload size={13} className="text-[#56851F]" />
                Trocar capa
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) => carregarImagem(e, "capa")}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          <div>
            <span className={estiloRotulo}>Logo do comércio (opcional)</span>
            <div className="mt-2 flex items-center gap-3">
              {logo ? (
                <div className="relative">
                  <img src={logo} alt="Logo" className="h-16 w-16 rounded-xl object-cover ring-1 ring-[#E7E1CF]" />
                  <button
                    type="button"
                    onClick={() => setLogo(null)}
                    className="absolute -right-1.5 -top-1.5 rounded-full bg-[#C93B2B] p-1 text-white"
                  >
                    <X size={10} />
                  </button>
                </div>
              ) : (
                <img
                  src="/goodplate.png"
                  alt="Logo padrão Good Plate"
                  className="h-16 w-16 rounded-full object-cover ring-1 ring-[#E7E1CF]"
                />
              )}
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#E7E1CF] px-3 py-2 text-xs font-semibold hover:border-[#56851F]/50">
                <Upload size={13} className="text-[#56851F]" />
                Enviar logo
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) => carregarImagem(e, "logo")}
                  className="hidden"
                />
              </label>
            </div>
          </div>
        </div>
      </section>

      <section className="space-y-4 rounded-2xl border border-[#E7E1CF] bg-[#FFFDFA] p-5 shadow-xs">
        <h3 className="font-display text-lg font-bold text-[#153D13]">Formas de atendimento</h3>
        <div className="flex flex-wrap gap-5">
          <label className="flex cursor-pointer items-center gap-2 text-sm text-[#263024]">
            <input
              type="checkbox"
              checked={aceitaMesa}
              onChange={(e) => setAceitaMesa(e.target.checked)}
              className="h-4 w-4 accent-[#56851F]"
            />
            Consumo na mesa
          </label>
          <label className="flex cursor-pointer items-center gap-2 text-sm text-[#263024]">
            <input
              type="checkbox"
              checked={aceitaRetirada}
              onChange={(e) => setAceitaRetirada(e.target.checked)}
              className="h-4 w-4 accent-[#56851F]"
            />
            Retirada no balcão
          </label>
          <label className="flex cursor-pointer items-center gap-2 text-sm text-[#263024]">
            <input
              type="checkbox"
              checked={aceitaEntrega}
              onChange={(e) => setAceitaEntrega(e.target.checked)}
              className="h-4 w-4 accent-[#56851F]"
            />
            Entrega (delivery)
          </label>
        </div>

        {aceitaEntrega && (
          <div className="max-w-xs">
            <label htmlFor="cfg-taxa" className={estiloRotulo}>
              Taxa fixa de entrega (R$ — 0 para grátis)
            </label>
            <input
              id="cfg-taxa"
              inputMode="decimal"
              value={taxaEntrega}
              onChange={(e) => setTaxaEntrega(e.target.value)}
              className={estiloCampo}
            />
          </div>
        )}
      </section>

      <section className="space-y-4 rounded-2xl border border-[#E7E1CF] bg-[#FFFDFA] p-5 shadow-xs">
        <div className="flex items-center gap-2">
          <Lock size={16} className="text-[#56851F]" />
          <h3 className="font-display text-lg font-bold text-[#153D13]">Alterar senha do painel (opcional)</h3>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="cfg-senha-atual" className={estiloRotulo}>
              Senha atual
            </label>
            <input
              id="cfg-senha-atual"
              type="password"
              value={senhaAtual}
              onChange={(e) => setSenhaAtual(e.target.value)}
              placeholder="Preencha só se quiser trocar"
              className={estiloCampo}
            />
          </div>
          <div>
            <label htmlFor="cfg-nova-senha" className={estiloRotulo}>
              Nova senha
            </label>
            <input
              id="cfg-nova-senha"
              type="password"
              value={novaSenha}
              onChange={(e) => setNovaSenha(e.target.value)}
              placeholder="Mínimo 4 caracteres"
              className={estiloCampo}
            />
          </div>
        </div>
      </section>

      {erro && (
        <p className="rounded-xl border border-[#C93B2B]/25 bg-[#C93B2B]/10 px-4 py-3 text-xs font-medium text-[#C93B2B]">
          {erro}
        </p>
      )}
      {sucesso && (
        <p className="flex items-center gap-2 rounded-xl border border-[#56851F]/35 bg-[#56851F]/10 px-4 py-3 text-xs font-semibold text-[#153D13]">
          <Check size={15} />
          {sucesso}
        </p>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => {
            if (window.confirm("Restaurar o cardápio de demonstração padrão? Suas alterações locais serão limpas.")) {
              onRestaurarPadrao();
            }
          }}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[#E7E1CF] bg-[#FFFDFA] px-4 py-2.5 text-xs font-semibold text-[#5A6557] hover:border-[#C93B2B]/40 hover:text-[#C93B2B]"
        >
          <RotateCcw size={14} />
          Restaurar cardápio padrão
        </button>

        <button
          type="submit"
          className="cd-cta-gradiente inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-extrabold text-[#153D13]"
        >
          <Save size={16} />
          Salvar configurações
        </button>
      </div>
    </form>
  );
}
