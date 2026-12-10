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
    <div className="mx-auto min-h-dvh w-full max-w-[460px] bg-[#FAF9F5] shadow-[0_0_40px_rgba(23,23,23,0.06)] sm:border-x sm:border-[#E8E3DF]">
      <div className={totalItens > 0 ? "pb-28" : "pb-12"}>
        {/* Cabeçalho fixo */}
        <header ref={cabecalhoRef} className="sticky top-0 z-30 border-b border-[#E8E3DF] bg-white/95 backdrop-blur">
          <div className="flex items-center gap-2.5 px-4 pt-3">
            <img
              src={estabelecimento.logo || "/logo.svg"}
              alt={estabelecimento.nome}
              className="h-8 w-8 shrink-0 rounded-lg object-cover"
            />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold tracking-tight text-[#171717]">{estabelecimento.nome}</p>
              <p className="truncate text-[11px] text-[#66615F]">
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
                  ? "border-[#76152F]/40 bg-[#76152F]/8 text-[#76152F]"
                  : "border-[#E8E3DF] text-[#66615F] hover:text-[#171717]")
              }
            >
              {buscaAberta ? <X size={16} strokeWidth={2} /> : <Search size={16} strokeWidth={2} />}
            </button>
            <Link
              href="/admin"
              title="Painel do estabelecimento"
              aria-label="Painel do estabelecimento"
              className="shrink-0 rounded-full border border-[#E8E3DF] p-2 text-[#66615F] transition-colors hover:border-[#76152F]/35 hover:text-[#76152F]"
            >
              <Settings size={16} strokeWidth={2} />
            </Link>
          </div>

          {buscaAberta && (
            <div className="px-4 pt-2.5">
              <label className="flex items-center gap-2 rounded-xl border border-[#E8E3DF] bg-white px-3 py-2">
                <Search size={15} className="shrink-0 text-[#66615F]" />
                <input
                  autoFocus
                  value={busca}
                  onChange={(e) => setBusca(e.target.value)}
                  placeholder="Buscar prato, bebida ou ingrediente..."
                  className="w-full bg-transparent text-sm text-[#171717] outline-none placeholder:text-[#66615F]/60"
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
                    "flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors " +
                    (ativa
                      ? "bg-[#76152F] text-white shadow-[0_6px_16px_-6px_rgba(118,21,47,0.5)]"
                      : "border border-[#E8E3DF] bg-white text-[#66615F] hover:border-[#76152F]/30")
                  }
                >
                  <Icone size={13} strokeWidth={2} className={ativa ? "text-white" : "text-[#D6A51D]"} />
                  {c.nome}
                </button>
              );
            })}
          </nav>
        </header>

        {/* Banner Hero do Estabelecimento */}
        <div className="cd-fade-up px-4 pt-3">
          <div className="relative overflow-hidden rounded-2xl bg-[#5B1025] text-white">
            {estabelecimento.capa && (
              <img
                src={estabelecimento.capa}
                alt=""
                aria-hidden
                className="absolute inset-y-0 right-0 h-full w-[45%] object-cover opacity-65"
              />
            )}
            <div
              aria-hidden
              className="absolute inset-0 bg-[linear-gradient(90deg,#76152F_44%,rgba(118,21,47,0.78)_68%,rgba(118,21,47,0.22)_100%)]"
            />
            <div className="relative px-4 py-5">
              <p className="font-display text-[24px] font-semibold leading-tight">{estabelecimento.nome}</p>
              <p className="mt-0.5 text-[13px] text-[#D6A51D]">
                {estabelecimento.subtitulo || estabelecimento.categoria}
              </p>

              <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px]">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-black/35 px-2.5 py-1 font-medium text-white/95">
                  <span
                    className={
                      "h-1.5 w-1.5 shrink-0 rounded-full " + (estabelecimento.aberto ? "bg-[#16856A]" : "bg-[#F04438]")
                    }
                  />
                  {estabelecimento.aberto ? "Aberto agora" : "Fechado"}
                </span>
                {mesaInicial && (
                  <span className="inline-flex items-center rounded-full bg-[#D6A51D] px-2.5 py-1 font-semibold text-[#2B1500]">
                    Mesa {mesaInicial}
                  </span>
                )}
              </div>

              {(estabelecimento.horario || estabelecimento.endereco) && (
                <div className="mt-3 space-y-1 text-[11px] text-white/80">
                  {estabelecimento.horario && (
                    <p className="flex items-center gap-1.5">
                      <Clock size={12} className="shrink-0 text-[#D6A51D]" />
                      {estabelecimento.horario}
                    </p>
                  )}
                  {estabelecimento.endereco && (
                    <p className="flex items-center gap-1.5">
                      <MapPin size={12} className="shrink-0 text-[#D6A51D]" />
                      {estabelecimento.endereco}
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>

          {estabelecimento.mensagemBoasVindas && (
            <p className="mt-2.5 rounded-xl border border-[#D6A51D]/30 bg-[#D6A51D]/8 px-3.5 py-2 text-xs leading-relaxed text-[#66615F]">
              {estabelecimento.mensagemBoasVindas}
            </p>
          )}
        </div>

        {/* Lista de Categorias e Produtos */}
        <main className="px-4">
          {categoriasFiltradas.length === 0 ? (
            <div className="mt-10 rounded-2xl border border-[#E8E3DF] bg-white p-8 text-center">
              <p className="text-sm font-semibold text-[#171717]">Nenhum item encontrado</p>
              <p className="mt-1 text-xs text-[#66615F]">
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
                    <Icone aria-hidden size={18} strokeWidth={2} className="shrink-0 text-[#D6A51D]" />
                    <h2 className="font-display text-lg font-semibold text-[#76152F]">{cat.nome}</h2>
                    <span aria-hidden className="h-px flex-1 bg-[#D6A51D]/35" />
                    <span className="shrink-0 text-xs tabular-nums text-[#66615F]">
                      {cat.produtos.length} {cat.produtos.length === 1 ? "item" : "itens"}
                    </span>
                  </div>

                  <div className="mt-2.5 space-y-2.5">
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
                            "flex w-full items-stretch gap-3 rounded-2xl border p-3 text-left shadow-[0_10px_30px_-24px_rgba(23,23,23,0.35)] transition-colors " +
                            (produto.disponivel
                              ? "border-[#E8E3DF] bg-white hover:border-[#76152F]/30"
                              : "cursor-not-allowed border-[#E8E3DF] bg-[#FAF9F5]")
                          }
                        >
                          <div className="flex min-w-0 flex-1 flex-col">
                            <p
                              className={
                                "text-[15px] font-semibold tracking-tight " +
                                (produto.disponivel ? "text-[#171717]" : "text-[#66615F]")
                              }
                            >
                              {produto.nome}
                            </p>
                            {produto.descricao && (
                              <p className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-[#66615F]">
                                {produto.descricao}
                              </p>
                            )}
                            <div className="mt-auto flex items-end justify-between gap-2 pt-2">
                              <span className="flex min-w-0 flex-wrap gap-1.5">
                                {!produto.disponivel ? (
                                  <span className="inline-flex items-center rounded px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[#8a1f2b] ring-1 ring-[#8a1f2b]/30">
                                    Indisponível
                                  </span>
                                ) : (
                                  produto.tags.map((t) => <TagProduto key={t} tag={t} />)
                                )}
                              </span>
                              <span className="shrink-0 text-right">
                                <span
                                  className={
                                    "block text-[15px] font-semibold tabular-nums " +
                                    (produto.disponivel ? "text-[#76152F]" : "text-[#66615F]/60 line-through")
                                  }
                                >
                                  {produto.variacoes.length > 0 ? "a partir de " : ""}
                                  {brl(precoMin)}
                                </span>
                                {produto.porcao && (
                                  <span className="block text-[10px] text-[#66615F]">{produto.porcao}</span>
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
                                "h-[100px] w-[100px] shrink-0 self-center rounded-xl object-cover ring-1 ring-[#E8E3DF] " +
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
        <footer className="mt-10 border-t border-[#E8E3DF] px-4 pt-5 text-center text-[11px] text-[#66615F]">
          <p className="font-semibold text-[#171717]">{estabelecimento.nome}</p>
          {estabelecimento.whatsapp && <p className="mt-0.5">WhatsApp: {formatarTelefone(estabelecimento.whatsapp)}</p>}
          <p className="mt-2 text-[10px] text-[#66615F]/75">Cardápio Digital</p>
        </footer>
      </div>

      {/* Barra flutuante da sacola */}
      {totalItens > 0 && (
        <div className="fixed inset-x-0 bottom-0 z-40 mx-auto w-full max-w-[460px] border-t border-[#E8E3DF] bg-white/95 px-4 pb-[max(0.85rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur">
          <button
            type="button"
            onClick={() => setSacolaAberta(true)}
            className="cd-dourado-gradiente flex w-full items-center justify-between rounded-xl px-4 py-3 text-sm font-bold text-[#2B1500] shadow-md transition-transform active:scale-[0.99]"
          >
            <span className="flex items-center gap-2">
              <span className="flex h-6 min-w-6 items-center justify-center rounded-full bg-[#2B1500]/15 px-1.5 text-xs tabular-nums">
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
                className="h-48 w-full rounded-xl object-cover ring-1 ring-[#E8E3DF]"
              />
            )}

            {produtoAberto.descricao && (
              <p className="text-xs leading-relaxed text-[#66615F]">{produtoAberto.descricao}</p>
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
              <div className="space-y-2 border-t border-[#E8E3DF] pt-3">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#171717]">Escolha o tamanho</p>
                  <span className="rounded bg-[#76152F]/10 px-1.5 py-0.5 text-[10px] font-semibold text-[#76152F]">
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
                          "flex w-full items-center justify-between rounded-xl border px-3.5 py-2.5 text-left text-sm transition-colors " +
                          (ativa
                            ? "border-[#76152F] bg-[#76152F]/6 font-semibold text-[#171717]"
                            : "border-[#E8E3DF] bg-white text-[#171717]")
                        }
                      >
                        <span>{v.nome}</span>
                        <span className="flex items-center gap-2 tabular-nums text-[#76152F]">
                          {brl(v.preco)}
                          <span
                            className={
                              "flex h-4 w-4 items-center justify-center rounded-full border " +
                              (ativa ? "border-[#76152F] bg-[#76152F] text-white" : "border-[#D0C9C4]")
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
                <div key={grupo.id} className="space-y-2 border-t border-[#E8E3DF] pt-3">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-[#171717]">{grupo.nome}</p>
                      <p className="text-[11px] text-[#66615F]">
                        {grupo.max === 1 ? "Escolha 1 opção" : `Escolha até ${grupo.max} opções`}
                      </p>
                    </div>
                    <span
                      className={
                        "rounded px-1.5 py-0.5 text-[10px] font-semibold " +
                        (grupo.obrigatorio ? "bg-[#76152F]/10 text-[#76152F]" : "bg-[#66615F]/10 text-[#66615F]")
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
                            "flex w-full items-center justify-between rounded-xl border px-3.5 py-2.5 text-left text-sm transition-colors " +
                            (marcada
                              ? "border-[#76152F] bg-[#76152F]/6 font-medium text-[#171717]"
                              : "border-[#E8E3DF] bg-white text-[#171717]")
                          }
                        >
                          <span>{opcao.nome}</span>
                          <span className="flex items-center gap-2 text-xs tabular-nums text-[#66615F]">
                            {opcao.preco > 0 ? `+ ${brl(opcao.preco)}` : "Grátis"}
                            <span
                              className={
                                "flex h-4 w-4 items-center justify-center rounded border " +
                                (marcada ? "border-[#76152F] bg-[#76152F] text-white" : "border-[#D0C9C4]")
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
            <div className="border-t border-[#E8E3DF] pt-3">
              <label htmlFor="obs-item" className="text-xs font-semibold text-[#171717]">
                Alguma observação?
              </label>
              <textarea
                id="obs-item"
                rows={2}
                value={obsItem}
                onChange={(e) => setObsItem(e.target.value)}
                placeholder="Ex.: sem cebola, tirar azeitona, ponto da carne..."
                className="mt-1.5 w-full rounded-xl border border-[#E8E3DF] bg-[#FAF9F5] px-3 py-2 text-sm text-[#171717] outline-none focus:border-[#76152F]/50"
              />
            </div>

            {erroSelecao && (
              <p className="rounded-xl border border-[#B42318]/25 bg-[#B42318]/8 px-3 py-2 text-xs font-medium text-[#B42318]">
                {erroSelecao}
              </p>
            )}

            {/* Rodapé do sheet: quantidade + adicionar */}
            <div className="flex items-center gap-3 pt-1">
              <div className="flex items-center gap-2 rounded-xl border border-[#E8E3DF] bg-[#FAF9F5] px-2 py-2">
                <button
                  type="button"
                  onClick={() => setQtdItem((q) => Math.max(1, q - 1))}
                  aria-label="Diminuir quantidade"
                  className="rounded-lg p-1 text-[#76152F] hover:bg-white"
                >
                  <Minus size={16} />
                </button>
                <span className="min-w-6 text-center text-sm font-bold tabular-nums">{qtdItem}</span>
                <button
                  type="button"
                  onClick={() => setQtdItem((q) => q + 1)}
                  aria-label="Aumentar quantidade"
                  className="rounded-lg p-1 text-[#76152F] hover:bg-white"
                >
                  <Plus size={16} />
                </button>
              </div>

              <button
                type="button"
                onClick={adicionarNaSacola}
                className="cd-dourado-gradiente flex flex-1 items-center justify-between rounded-xl px-4 py-3 text-sm font-bold text-[#2B1500] shadow-sm"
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
