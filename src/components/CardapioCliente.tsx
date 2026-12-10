"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Check, Clock, MapPin, Minus, Plus, Search, Settings, ShoppingBag, X } from "lucide-react";
import { CarrinhoSheet } from "@/components/CarrinhoSheet";
import { Sheet, TagProduto, iconeCategoria } from "@/components/ui";
import { brl, formatarTelefone } from "@/lib/format";
import { lerCardapioLocal } from "@/lib/storage";
import { calcularSubtotal } from "@/lib/whatsapp";
import type {
  CardapioPublicoDTO,
  GrupoComplementoDTO,
  ItemCarrinho,
  OpcaoComplementoDTO,
  ProdutoDTO,
  VariacaoDTO,
} from "@/types/cardapio";

/* eslint-disable @next/next/no-img-element -- fotos locais ou enviadas pelo painel */

const CHAVE_STORAGE = "cardapio_digital_sacola_v1";

function gerarChaveItem(
  produtoId: string,
  variacaoId: string | undefined,
  complementos: OpcaoComplementoDTO[],
  obs: string,
): string {
  const compIds = complementos
    .map((c) => c.id)
    .sort()
    .join(",");
  return `${produtoId}|${variacaoId ?? ""}|${compIds}|${obs.trim().toLowerCase()}`;
}

export function CardapioCliente({ dadosIniciais }: { dadosIniciais: CardapioPublicoDTO }) {
  const searchParams = useSearchParams();
  const mesaInicial = searchParams.get("mesa") ?? undefined;
  const [dados, setDados] = useState<CardapioPublicoDTO>(dadosIniciais);
  const { estabelecimento } = dados;
  const categorias = useMemo(() => dados.categorias.filter((c) => c.ativa), [dados.categorias]);

  const [buscaAberta, setBuscaAberta] = useState(false);
  const [busca, setBusca] = useState("");
  const [filtroAtivo, setFiltroAtivo] = useState<string>("tudo");

  /* Carrinho persistido localmente */
  const [itensCarrinho, setItensCarrinho] = useState<ItemCarrinho[]>([]);
  const [carrinhoPronto, setCarrinhoPronto] = useState(false);
  const [sacolaAberta, setSacolaAberta] = useState(false);

  /* Sheet de detalhe do produto */
  const [produtoAberto, setProdutoAberto] = useState<ProdutoDTO | null>(null);
  const [qtdItem, setQtdItem] = useState(1);
  const [obsItem, setObsItem] = useState("");
  const [variacaoSelecionada, setVariacaoSelecionada] = useState<VariacaoDTO | null>(null);
  const [escolhasComp, setEscolhasComp] = useState<Record<string, OpcaoComplementoDTO[]>>({});
  const [erroSelecao, setErroSelecao] = useState<string | null>(null);

  const cabecalhoRef = useRef<HTMLElement | null>(null);
  const navRef = useRef<HTMLElement | null>(null);
  const secoesRef = useRef<Record<string, HTMLElement | null>>({});
  const chipsRef = useRef<Record<string, HTMLButtonElement | null>>({});
  const travaScrollRef = useRef(false);

  useEffect(() => {
    let ativo = true;
    void Promise.resolve().then(() => {
      if (!ativo) return;
      setDados(lerCardapioLocal());
      try {
        const salvo = window.localStorage.getItem(CHAVE_STORAGE);
        if (salvo) {
          const parsed = JSON.parse(salvo) as ItemCarrinho[];
          if (Array.isArray(parsed)) setItensCarrinho(parsed);
        }
      } catch {
        // Ignora storage corrompido
      } finally {
        setCarrinhoPronto(true);
      }
    });
    const aoAtualizarStorage = () => {
      setDados(lerCardapioLocal());
    };
    window.addEventListener("storage", aoAtualizarStorage);
    return () => {
      ativo = false;
      window.removeEventListener("storage", aoAtualizarStorage);
    };
  }, []);

  useEffect(() => {
    if (!carrinhoPronto) return;
    try {
      window.localStorage.setItem(CHAVE_STORAGE, JSON.stringify(itensCarrinho));
    } catch {
      // Ignora quota
    }
  }, [itensCarrinho, carrinhoPronto]);

  const categoriasFiltradas = useMemo(() => {
    const termo = busca.trim().toLowerCase();
    return categorias
      .map((cat) => ({
        ...cat,
        produtos: termo
          ? cat.produtos.filter((p) => `${p.nome} ${p.descricao}`.toLowerCase().includes(termo))
          : cat.produtos,
      }))
      .filter((cat) => cat.produtos.length > 0);
  }, [categorias, busca]);

  const centralizarChip = useCallback((id: string) => {
    const nav = navRef.current;
    const chip = chipsRef.current[id];
    if (!nav || !chip) return;
    const alvo = chip.offsetLeft - nav.clientWidth / 2 + chip.offsetWidth / 2;
    nav.scrollTo({ left: Math.max(0, alvo), behavior: "smooth" });
  }, []);

  const irParaCategoria = (id: string) => {
    setFiltroAtivo(id);
    centralizarChip(id);
    travaScrollRef.current = true;
    if (id === "tudo") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      const secao = secoesRef.current[id];
      if (secao) {
        const topo =
          secao.getBoundingClientRect().top + window.scrollY - (cabecalhoRef.current?.offsetHeight ?? 0) - 12;
        window.scrollTo({ top: Math.max(0, topo), behavior: "smooth" });
      }
    }
    window.setTimeout(() => {
      travaScrollRef.current = false;
    }, 500);
  };

  useEffect(() => {
    const aoRolar = () => {
      if (travaScrollRef.current) return;
      if (window.scrollY < 100) {
        setFiltroAtivo("tudo");
        return;
      }
      const linha = (cabecalhoRef.current?.offsetHeight ?? 0) + 32;
      let atual = "tudo";
      for (const cat of categoriasFiltradas) {
        const el = secoesRef.current[cat.id];
        if (el && el.getBoundingClientRect().top <= linha) {
          atual = cat.id;
        }
      }
      setFiltroAtivo(atual);
    };
    window.addEventListener("scroll", aoRolar, { passive: true });
    return () => window.removeEventListener("scroll", aoRolar);
  }, [categoriasFiltradas]);

  const abrirProduto = (produto: ProdutoDTO) => {
    if (!produto.disponivel) return;
    setProdutoAberto(produto);
    setQtdItem(1);
    setObsItem("");
    setVariacaoSelecionada(produto.variacoes.length === 1 ? (produto.variacoes[0] ?? null) : null);
    setEscolhasComp({});
    setErroSelecao(null);
  };

  const alternarComplemento = (grupo: GrupoComplementoDTO, opcao: OpcaoComplementoDTO) => {
    setErroSelecao(null);
    setEscolhasComp((anterior) => {
      const atuais = anterior[grupo.id] ?? [];
      const jaMarcada = atuais.some((o) => o.id === opcao.id);

      if (grupo.max === 1) {
        return { ...anterior, [grupo.id]: jaMarcada && !grupo.obrigatorio ? [] : [opcao] };
      }

      if (jaMarcada) {
        return { ...anterior, [grupo.id]: atuais.filter((o) => o.id !== opcao.id) };
      }

      if (atuais.length >= grupo.max) {
        return anterior;
      }
      return { ...anterior, [grupo.id]: [...atuais, opcao] };
    });
  };

  const complementosSelecionados = useMemo(() => Object.values(escolhasComp).flat(), [escolhasComp]);

  const precoItemAtual = useMemo(() => {
    if (!produtoAberto) return 0;
    const base =
      variacaoSelecionada?.preco ??
      (produtoAberto.variacoes.length > 0
        ? Math.min(...produtoAberto.variacoes.map((v) => v.preco))
        : produtoAberto.preco);
    const extras = complementosSelecionados.reduce((soma, c) => soma + c.preco, 0);
    return (base + extras) * qtdItem;
  }, [produtoAberto, variacaoSelecionada, complementosSelecionados, qtdItem]);

  const adicionarNaSacola = () => {
    if (!produtoAberto) return;

    if (produtoAberto.variacoes.length > 0 && !variacaoSelecionada) {
      setErroSelecao("Escolha um tamanho / variação para continuar.");
      return;
    }

    for (const grupo of produtoAberto.gruposComplemento) {
      const marcados = (escolhasComp[grupo.id] ?? []).length;
      const minimo = grupo.obrigatorio ? Math.max(1, grupo.min) : grupo.min;
      if (marcados < minimo) {
        setErroSelecao(`Escolha ao menos ${minimo} opção em “${grupo.nome}”.`);
        return;
      }
    }

    const chave = gerarChaveItem(produtoAberto.id, variacaoSelecionada?.id, complementosSelecionados, obsItem);

    setItensCarrinho((atual) => {
      const existe = atual.find((i) => i.chave === chave);
      if (existe) {
        return atual.map((i) => (i.chave === chave ? { ...i, qtd: i.qtd + qtdItem } : i));
      }
      return [
        ...atual,
        {
          chave,
          produto: produtoAberto,
          qtd: qtdItem,
          variacao: variacaoSelecionada ?? undefined,
          complementos: complementosSelecionados,
          obs: obsItem.trim() || undefined,
        },
      ];
    });

    setProdutoAberto(null);
  };

  const alterarQtd = (chave: string, delta: number) => {
    setItensCarrinho((atual) =>
      atual
        .map((item) => (item.chave === chave ? { ...item, qtd: item.qtd + delta } : item))
        .filter((item) => item.qtd > 0),
    );
  };

  const removerItem = (chave: string) => {
    setItensCarrinho((atual) => atual.filter((item) => item.chave !== chave));
  };

  const totalItens = itensCarrinho.reduce((soma, i) => soma + i.qtd, 0);
  const subtotalSacola = calcularSubtotal(itensCarrinho);

  return (
    <div className="mx-auto min-h-dvh w-full max-w-[460px] bg-[#F4F7FB] shadow-[0_0_50px_rgba(37,99,235,0.08)] sm:border-x sm:border-[#E2E8F0]">
      <div className={totalItens > 0 ? "pb-28" : "pb-12"}>
        {/* Cabeçalho fixo */}
        <header ref={cabecalhoRef} className="sticky top-0 z-30 border-b border-[#E2E8F0] bg-white/95 backdrop-blur">
          <div className="flex items-center gap-2.5 px-4 pt-3">
            <img
              src={estabelecimento.logo || "/logo.svg"}
              alt={estabelecimento.nome}
              className="h-9 w-9 shrink-0 rounded-xl object-cover shadow-sm"
            />
            <div className="min-w-0 flex-1">
              <p className="font-display truncate text-sm font-bold text-[#0F172A]">{estabelecimento.nome}</p>
              <p className="truncate text-[11px] text-[#64748B]">
                {mesaInicial ? `Mesa ${mesaInicial} · ` : ""}
                {estabelecimento.aberto ? "Aberto para pedidos" : "Fechado no momento"}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                if (buscaAberta) {
                  setBuscaAberta(false);
                  setBusca("");
                } else {
                  setBuscaAberta(true);
                }
              }}
              aria-label={buscaAberta ? "Fechar busca" : "Buscar no cardápio"}
              className={
                "shrink-0 rounded-full border p-2 transition-colors " +
                (buscaAberta
                  ? "border-[#2563EB]/40 bg-[#EFF6FF] text-[#2563EB]"
                  : "border-[#E2E8F0] text-[#64748B] hover:border-[#BFDBFE] hover:text-[#1D4ED8]")
              }
            >
              {buscaAberta ? <X size={16} strokeWidth={2} /> : <Search size={16} strokeWidth={2} />}
            </button>
            <Link
              href="/admin"
              title="Painel do estabelecimento"
              aria-label="Painel do estabelecimento"
              className="shrink-0 rounded-full border border-[#E2E8F0] p-2 text-[#64748B] transition-colors hover:border-[#BFDBFE] hover:text-[#1D4ED8]"
            >
              <Settings size={16} strokeWidth={2} />
            </Link>
          </div>

          {buscaAberta && (
            <div className="px-4 pt-2.5">
              <label className="flex items-center gap-2 rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] px-3 py-2 focus-within:border-[#2563EB] focus-within:bg-white focus-within:ring-2 focus-within:ring-[#2563EB]/15">
                <Search size={15} className="shrink-0 text-[#2563EB]" />
                <input
                  autoFocus
                  value={busca}
                  onChange={(e) => setBusca(e.target.value)}
                  placeholder="Buscar prato, bebida ou ingrediente..."
                  className="w-full bg-transparent text-sm text-[#0F172A] outline-none placeholder:text-[#94A3B8]"
                />
              </label>
            </div>
          )}

          {/* Chips de categoria */}
          <nav ref={navRef} className="cd-hscroll flex gap-2 overflow-x-auto px-4 py-2.5">
            {[{ id: "tudo", nome: "Tudo", icone: "tudo" }, ...categoriasFiltradas].map((c) => {
              const Icone = iconeCategoria(c.icone);
              const ativa = filtroAtivo === c.id;
              return (
                <button
                  key={c.id}
                  type="button"
                  ref={(el) => {
                    chipsRef.current[c.id] = el;
                  }}
                  onClick={() => irParaCategoria(c.id)}
                  className={
                    "flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all " +
                    (ativa
                      ? "bg-[#2563EB] text-white shadow-[0_6px_16px_-4px_rgba(37,99,235,0.55)]"
                      : "border border-[#E2E8F0] bg-white text-[#475569] hover:border-[#93C5FD] hover:text-[#1D4ED8]")
                  }
                >
                  <Icone size={13} strokeWidth={2} className={ativa ? "text-white" : "text-[#0EA5E9]"} />
                  {c.nome}
                </button>
              );
            })}
          </nav>
        </header>

        {/* Banner Hero Luminoso em Azul Safira */}
        <div className="cd-fade-up px-4 pt-3.5">
          <div className="relative overflow-hidden rounded-2xl bg-[#1D4ED8] text-white shadow-[0_14px_32px_-12px_rgba(37,99,235,0.45)]">
            {estabelecimento.capa && (
              <img
                src={estabelecimento.capa}
                alt=""
                aria-hidden
                className="absolute inset-y-0 right-0 h-full w-[46%] object-cover opacity-70"
              />
            )}
            <div
              aria-hidden
              className="absolute inset-0 bg-[linear-gradient(105deg,#1D4ED8_38%,rgba(37,99,235,0.88)_64%,rgba(14,165,233,0.32)_100%)]"
            />
            <div className="relative px-4 py-5">
              <p className="font-display text-[24px] font-extrabold leading-tight tracking-tight">
                {estabelecimento.nome}
              </p>
              <p className="mt-0.5 text-[13px] font-medium text-[#BAE6FD]">
                {estabelecimento.subtitulo || estabelecimento.categoria}
              </p>

              <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px]">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/15 px-2.5 py-1 font-semibold text-white backdrop-blur-sm">
                  <span
                    className={
                      "h-1.5 w-1.5 shrink-0 rounded-full " + (estabelecimento.aberto ? "bg-[#34D399]" : "bg-[#FDA4AF]")
                    }
                  />
                  {estabelecimento.aberto ? "Aberto agora" : "Fechado"}
                </span>
                {mesaInicial && (
                  <span className="inline-flex items-center rounded-full bg-white px-2.5 py-1 font-bold text-[#1D4ED8] shadow-sm">
                    Mesa {mesaInicial}
                  </span>
                )}
              </div>

              {(estabelecimento.horario || estabelecimento.endereco) && (
                <div className="mt-3 space-y-1 text-[11px] text-white/90">
                  {estabelecimento.horario && (
                    <p className="flex items-center gap-1.5">
                      <Clock size={12} className="shrink-0 text-[#7DD3FC]" />
                      {estabelecimento.horario}
                    </p>
                  )}
                  {estabelecimento.endereco && (
                    <p className="flex items-center gap-1.5">
                      <MapPin size={12} className="shrink-0 text-[#7DD3FC]" />
                      {estabelecimento.endereco}
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>

          {estabelecimento.mensagemBoasVindas && (
            <p className="mt-2.5 rounded-xl border border-[#BFDBFE] bg-[#EFF6FF] px-3.5 py-2.5 text-xs leading-relaxed text-[#1E40AF]">
              {estabelecimento.mensagemBoasVindas}
            </p>
          )}
        </div>

        {/* Lista de Categorias e Produtos */}
        <main className="px-4">
          {categoriasFiltradas.length === 0 ? (
            <div className="mt-10 rounded-2xl border border-[#E2E8F0] bg-white p-8 text-center">
              <p className="font-display text-sm font-bold text-[#0F172A]">Nenhum item encontrado</p>
              <p className="mt-1 text-xs text-[#64748B]">
                {busca ? `Não encontramos resultados para “${busca}”.` : "O cardápio ainda não possui itens ativos."}
              </p>
            </div>
          ) : (
            categoriasFiltradas.map((cat) => {
              const Icone = iconeCategoria(cat.icone);
              return (
                <section
                  key={cat.id}
                  ref={(el) => {
                    secoesRef.current[cat.id] = el;
                  }}
                  className="mt-6"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#EFF6FF] text-[#2563EB]">
                      <Icone aria-hidden size={15} strokeWidth={2.2} />
                    </span>
                    <h2 className="font-display text-lg font-bold text-[#0F172A]">{cat.nome}</h2>
                    <span aria-hidden className="h-px flex-1 bg-[#DBEAFE]" />
                    <span className="shrink-0 text-xs font-medium tabular-nums text-[#64748B]">
                      {cat.produtos.length} {cat.produtos.length === 1 ? "item" : "itens"}
                    </span>
                  </div>

                  <div className="mt-3 space-y-2.5">
                    {cat.produtos.map((produto) => {
                      const precoMin =
                        produto.variacoes.length > 0
                          ? Math.min(...produto.variacoes.map((v) => v.preco))
                          : produto.preco;

                      return (
                        <button
                          key={produto.id}
                          type="button"
                          onClick={() => abrirProduto(produto)}
                          disabled={!produto.disponivel}
                          className={
                            "flex w-full items-stretch gap-3 rounded-2xl border p-3.5 text-left transition-all " +
                            (produto.disponivel
                              ? "border-[#E2E8F0] bg-white shadow-[0_8px_24px_-18px_rgba(15,23,42,0.22)] hover:border-[#93C5FD] hover:shadow-[0_12px_28px_-14px_rgba(37,99,235,0.28)]"
                              : "cursor-not-allowed border-[#E2E8F0] bg-[#F8FAFC]")
                          }
                        >
                          <div className="flex min-w-0 flex-1 flex-col">
                            <p
                              className={
                                "font-display text-[15px] font-bold tracking-tight " +
                                (produto.disponivel ? "text-[#0F172A]" : "text-[#64748B]")
                              }
                            >
                              {produto.nome}
                            </p>
                            {produto.descricao && (
                              <p className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-[#64748B]">
                                {produto.descricao}
                              </p>
                            )}
                            <div className="mt-auto flex items-end justify-between gap-2 pt-2.5">
                              <span className="flex min-w-0 flex-wrap gap-1.5">
                                {!produto.disponivel ? (
                                  <span className="inline-flex items-center rounded-full bg-[#FFF1F2] px-2 py-0.5 text-[10px] font-semibold text-[#E11D48] ring-1 ring-[#FECDD3]">
                                    Indisponível
                                  </span>
                                ) : (
                                  produto.tags.map((t) => <TagProduto key={t} tag={t} />)
                                )}
                              </span>
                              <span className="shrink-0 text-right">
                                <span
                                  className={
                                    "block text-[15px] font-bold tabular-nums " +
                                    (produto.disponivel ? "text-[#1D4ED8]" : "text-[#94A3B8] line-through")
                                  }
                                >
                                  {produto.variacoes.length > 0 ? "a partir de " : ""}
                                  {brl(precoMin)}
                                </span>
                                {produto.porcao && (
                                  <span className="block text-[10px] text-[#64748B]">{produto.porcao}</span>
                                )}
                              </span>
                            </div>
                          </div>

                          {produto.foto && (
                            <img
                              src={produto.foto}
                              alt=""
                              loading="lazy"
                              className={
                                "h-[98px] w-[98px] shrink-0 self-center rounded-xl object-cover ring-1 ring-[#E2E8F0] " +
                                (!produto.disponivel ? "opacity-45 grayscale" : "")
                              }
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </section>
              );
            })
          )}
        </main>

        {/* Rodapé discreto */}
        <footer className="mt-10 border-t border-[#E2E8F0] px-4 pt-5 text-center text-[11px] text-[#64748B]">
          <p className="font-display font-bold text-[#0F172A]">{estabelecimento.nome}</p>
          {estabelecimento.whatsapp && <p className="mt-0.5">WhatsApp: {formatarTelefone(estabelecimento.whatsapp)}</p>}
          <p className="mt-2 text-[10px] text-[#94A3B8]">Cardápio Digital</p>
        </footer>
      </div>

      {/* Barra flutuante da sacola */}
      {totalItens > 0 && (
        <div className="fixed inset-x-0 bottom-0 z-40 mx-auto w-full max-w-[460px] border-t border-[#E2E8F0] bg-white/95 px-4 pb-[max(0.85rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur">
          <button
            type="button"
            onClick={() => setSacolaAberta(true)}
            className="cd-cta-gradiente flex w-full items-center justify-between rounded-xl px-4 py-3.5 text-sm font-bold text-white transition-transform active:scale-[0.99]"
          >
            <span className="flex items-center gap-2">
              <span className="flex h-6 min-w-6 items-center justify-center rounded-full bg-white/20 px-1.5 text-xs tabular-nums">
                {totalItens}
              </span>
              Ver sacola
            </span>
            <span className="flex items-center gap-1.5 tabular-nums">
              {brl(subtotalSacola)}
              <ShoppingBag size={16} strokeWidth={2.2} />
            </span>
          </button>
        </div>
      )}

      {/* Bottom sheet do produto selecionado */}
      <Sheet aberto={Boolean(produtoAberto)} onFechar={() => setProdutoAberto(null)} titulo={produtoAberto?.nome ?? ""}>
        {produtoAberto && (
          <div className="space-y-4 pt-1">
            {produtoAberto.foto && (
              <img
                src={produtoAberto.foto}
                alt={produtoAberto.nome}
                className="h-48 w-full rounded-2xl object-cover ring-1 ring-[#E2E8F0]"
              />
            )}

            {produtoAberto.descricao && (
              <p className="text-xs leading-relaxed text-[#64748B]">{produtoAberto.descricao}</p>
            )}

            {produtoAberto.tags.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {produtoAberto.tags.map((t) => (
                  <TagProduto key={t} tag={t} />
                ))}
              </div>
            )}

            {/* Variações */}
            {produtoAberto.variacoes.length > 0 && (
              <div className="space-y-2 border-t border-[#E2E8F0] pt-3">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#0F172A]">Escolha o tamanho</p>
                  <span className="rounded-full bg-[#EFF6FF] px-2 py-0.5 text-[10px] font-semibold text-[#2563EB]">
                    Obrigatório
                  </span>
                </div>
                <div className="space-y-1.5">
                  {produtoAberto.variacoes.map((v) => {
                    const ativa = variacaoSelecionada?.id === v.id;
                    return (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() => {
                          setVariacaoSelecionada(v);
                          setErroSelecao(null);
                        }}
                        className={
                          "flex w-full items-center justify-between rounded-xl border px-3.5 py-2.5 text-left text-sm transition-all " +
                          (ativa
                            ? "border-[#2563EB] bg-[#EFF6FF] font-semibold text-[#0F172A]"
                            : "border-[#E2E8F0] bg-white text-[#0F172A] hover:border-[#BFDBFE]")
                        }
                      >
                        <span>{v.nome}</span>
                        <span className="flex items-center gap-2 font-semibold tabular-nums text-[#1D4ED8]">
                          {brl(v.preco)}
                          <span
                            className={
                              "flex h-4 w-4 items-center justify-center rounded-full border " +
                              (ativa ? "border-[#2563EB] bg-[#2563EB] text-white" : "border-[#CBD5E1]")
                            }
                          >
                            {ativa && <Check size={10} strokeWidth={3} />}
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Grupos de Complementos */}
            {produtoAberto.gruposComplemento.map((grupo) => {
              const selecionadasGrupo = escolhasComp[grupo.id] ?? [];
              return (
                <div key={grupo.id} className="space-y-2 border-t border-[#E2E8F0] pt-3">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-[#0F172A]">{grupo.nome}</p>
                      <p className="text-[11px] text-[#64748B]">
                        {grupo.max === 1 ? "Escolha 1 opção" : `Escolha até ${grupo.max} opções`}
                      </p>
                    </div>
                    <span
                      className={
                        "rounded-full px-2 py-0.5 text-[10px] font-semibold " +
                        (grupo.obrigatorio ? "bg-[#EFF6FF] text-[#2563EB]" : "bg-[#F1F5F9] text-[#64748B]")
                      }
                    >
                      {grupo.obrigatorio ? "Obrigatório" : "Opcional"}
                    </span>
                  </div>

                  <div className="space-y-1.5">
                    {grupo.opcoes.map((opcao) => {
                      const marcada = selecionadasGrupo.some((o) => o.id === opcao.id);
                      return (
                        <button
                          key={opcao.id}
                          type="button"
                          onClick={() => alternarComplemento(grupo, opcao)}
                          className={
                            "flex w-full items-center justify-between rounded-xl border px-3.5 py-2.5 text-left text-sm transition-all " +
                            (marcada
                              ? "border-[#2563EB] bg-[#EFF6FF] font-medium text-[#0F172A]"
                              : "border-[#E2E8F0] bg-white text-[#0F172A] hover:border-[#BFDBFE]")
                          }
                        >
                          <span>{opcao.nome}</span>
                          <span className="flex items-center gap-2 text-xs tabular-nums text-[#64748B]">
                            {opcao.preco > 0 ? `+ ${brl(opcao.preco)}` : "Grátis"}
                            <span
                              className={
                                "flex h-4 w-4 items-center justify-center rounded border " +
                                (marcada ? "border-[#2563EB] bg-[#2563EB] text-white" : "border-[#CBD5E1]")
                              }
                            >
                              {marcada && <Check size={10} strokeWidth={3} />}
                            </span>
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}

            {/* Observação do item */}
            <div className="border-t border-[#E2E8F0] pt-3">
              <label htmlFor="obs-item" className="text-xs font-semibold text-[#0F172A]">
                Alguma observação?
              </label>
              <textarea
                id="obs-item"
                rows={2}
                value={obsItem}
                onChange={(e) => setObsItem(e.target.value)}
                placeholder="Ex.: sem cebola, tirar azeitona, ponto da carne..."
                className="mt-1.5 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-sm text-[#0F172A] outline-none focus:border-[#2563EB] focus:bg-white focus:ring-2 focus:ring-[#2563EB]/15"
              />
            </div>

            {erroSelecao && (
              <p className="rounded-xl border border-[#FECDD3] bg-[#FFF1F2] px-3 py-2 text-xs font-medium text-[#E11D48]">
                {erroSelecao}
              </p>
            )}

            {/* Rodapé do sheet: quantidade + adicionar */}
            <div className="flex items-center gap-3 pt-1">
              <div className="flex items-center gap-2 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-2 py-2">
                <button
                  type="button"
                  onClick={() => setQtdItem((q) => Math.max(1, q - 1))}
                  aria-label="Diminuir quantidade"
                  className="rounded-lg p-1 text-[#2563EB] hover:bg-white"
                >
                  <Minus size={16} />
                </button>
                <span className="min-w-6 text-center text-sm font-bold tabular-nums text-[#0F172A]">{qtdItem}</span>
                <button
                  type="button"
                  onClick={() => setQtdItem((q) => q + 1)}
                  aria-label="Aumentar quantidade"
                  className="rounded-lg p-1 text-[#2563EB] hover:bg-white"
                >
                  <Plus size={16} />
                </button>
              </div>

              <button
                type="button"
                onClick={adicionarNaSacola}
                className="cd-cta-gradiente flex flex-1 items-center justify-between rounded-xl px-4 py-3 text-sm font-bold text-white"
              >
                <span>Adicionar</span>
                <span className="tabular-nums">{brl(precoItemAtual)}</span>
              </button>
            </div>
          </div>
        )}
      </Sheet>

      {/* Bottom sheet da sacola e envio WhatsApp */}
      <CarrinhoSheet
        aberto={sacolaAberta}
        onFechar={() => setSacolaAberta(false)}
        estabelecimento={estabelecimento}
        itens={itensCarrinho}
        mesaInicial={mesaInicial}
        onAlterarQtd={alterarQtd}
        onRemover={removerItem}
        onLimpar={() => setItensCarrinho([])}
      />
    </div>
  );
}
