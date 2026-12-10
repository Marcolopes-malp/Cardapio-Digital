"use client";

import { useState, type FormEvent } from "react";
import { ArrowDown, ArrowUp, Eye, EyeOff, Pencil, Plus, Trash2 } from "lucide-react";
import { ModalProduto } from "@/components/admin/ModalProduto";
import { TagProduto, iconeCategoria } from "@/components/ui";
import { brl } from "@/lib/format";
import { gerarId } from "@/lib/storage";
import { ICONES_CATEGORIA, type CategoriaDTO, type ProdutoDTO } from "@/types/cardapio";

/* eslint-disable @next/next/no-img-element -- miniaturas do cardápio */

export function AbaCardapio({
  categorias,
  onAtualizarCategorias,
}: {
  categorias: CategoriaDTO[];
  onAtualizarCategorias: (novas: CategoriaDTO[]) => void;
}) {
  const [novaCatNome, setNovaCatNome] = useState("");
  const [novaCatIcone, setNovaCatIcone] = useState("pratos");

  const [editandoCatId, setEditandoCatId] = useState<string | null>(null);
  const [editCatNome, setEditCatNome] = useState("");
  const [editCatIcone, setEditCatIcone] = useState("pratos");

  const [modalProduto, setModalProduto] = useState<{
    aberto: boolean;
    categoriaPadraoId: string;
    produto: ProdutoDTO | null;
  }>({ aberto: false, categoriaPadraoId: "", produto: null });

  const totalProdutos = categorias.reduce((soma, c) => soma + c.produtos.length, 0);
  const pausados = categorias.reduce((soma, c) => soma + c.produtos.filter((p) => !p.disponivel).length, 0);

  const criarCategoria = (e: FormEvent) => {
    e.preventDefault();
    if (!novaCatNome.trim()) return;
    const nova: CategoriaDTO = {
      id: gerarId("cat"),
      nome: novaCatNome.trim(),
      icone: novaCatIcone,
      ordem: categorias.length,
      ativa: true,
      produtos: [],
    };
    onAtualizarCategorias([...categorias, nova]);
    setNovaCatNome("");
  };

  const salvarEdicaoCategoria = (id: string) => {
    if (!editCatNome.trim()) return;
    onAtualizarCategorias(
      categorias.map((c) => (c.id === id ? { ...c, nome: editCatNome.trim(), icone: editCatIcone } : c)),
    );
    setEditandoCatId(null);
  };

  const alternarCategoria = (cat: CategoriaDTO) => {
    onAtualizarCategorias(categorias.map((c) => (c.id === cat.id ? { ...c, ativa: !c.ativa } : c)));
  };

  const moverCategoria = (indice: number, direcao: -1 | 1) => {
    const destino = indice + direcao;
    if (destino < 0 || destino >= categorias.length) return;
    const novaOrdem = [...categorias];
    const [movida] = novaOrdem.splice(indice, 1);
    if (!movida) return;
    novaOrdem.splice(destino, 0, movida);
    onAtualizarCategorias(novaOrdem.map((c, i) => ({ ...c, ordem: i })));
  };

  const excluirCategoria = (cat: CategoriaDTO) => {
    const ok = window.confirm(
      `Excluir a categoria “${cat.nome}”? Todos os ${cat.produtos.length} produto(s) dela também serão removidos.`,
    );
    if (!ok) return;
    onAtualizarCategorias(categorias.filter((c) => c.id !== cat.id));
  };

  const alternarProduto = (produto: ProdutoDTO) => {
    onAtualizarCategorias(
      categorias.map((c) => ({
        ...c,
        produtos: c.produtos.map((p) => (p.id === produto.id ? { ...p, disponivel: !p.disponivel } : p)),
      })),
    );
  };

  const excluirProduto = (produto: ProdutoDTO) => {
    if (!window.confirm(`Excluir “${produto.nome}” do cardápio?`)) return;
    onAtualizarCategorias(
      categorias.map((c) => ({
        ...c,
        produtos: c.produtos.filter((p) => p.id !== produto.id),
      })),
    );
  };

  const salvarProduto = (produtoSalvo: ProdutoDTO) => {
    const semAntigo = categorias.map((c) => ({
      ...c,
      produtos: c.produtos.filter((p) => p.id !== produtoSalvo.id),
    }));

    const atualizado = semAntigo.map((c) => {
      if (c.id !== produtoSalvo.categoriaId) return c;
      const lista = [...c.produtos, { ...produtoSalvo, ordem: c.produtos.length }];
      return { ...c, produtos: lista };
    });

    onAtualizarCategorias(atualizado);
    setModalProduto({ aberto: false, categoriaPadraoId: "", produto: null });
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-2xl border border-[#E8E3DF] bg-white p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#66615F]">Categorias</p>
          <p className="font-display mt-1 text-2xl font-semibold text-[#76152F]">{categorias.length}</p>
        </div>
        <div className="rounded-2xl border border-[#E8E3DF] bg-white p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#66615F]">Itens no cardápio</p>
          <p className="font-display mt-1 text-2xl font-semibold text-[#171717]">{totalProdutos}</p>
        </div>
        <div className="rounded-2xl border border-[#E8E3DF] bg-white p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#66615F]">Pausados agora</p>
          <p className="font-display mt-1 text-2xl font-semibold text-[#B42318]">{pausados}</p>
        </div>
      </div>

      <form
        onSubmit={criarCategoria}
        className="flex flex-wrap items-center gap-2.5 rounded-2xl border border-[#E8E3DF] bg-white p-4"
      >
        <input
          value={novaCatNome}
          onChange={(e) => setNovaCatNome(e.target.value)}
          placeholder="Nova categoria (ex.: Promoções, Bebidas, Porções)"
          className="min-w-[200px] flex-1 rounded-xl border border-[#E8E3DF] bg-[#FAF9F5] px-3.5 py-2.5 text-sm outline-none focus:border-[#76152F]"
        />
        <select
          value={novaCatIcone}
          onChange={(e) => setNovaCatIcone(e.target.value)}
          aria-label="Ícone da categoria"
          className="rounded-xl border border-[#E8E3DF] bg-[#FAF9F5] px-3 py-2.5 text-sm outline-none focus:border-[#76152F]"
        >
          {ICONES_CATEGORIA.map((ic) => (
            <option key={ic.id} value={ic.id}>
              {ic.nome}
            </option>
          ))}
        </select>
        <button
          type="submit"
          disabled={!novaCatNome.trim()}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#76152F] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#5B1025] disabled:opacity-50"
        >
          <Plus size={15} />
          Criar categoria
        </button>
      </form>

      <div className="space-y-4">
        {categorias.map((cat, idx) => {
          const Icone = iconeCategoria(cat.icone);
          const emEdicao = editandoCatId === cat.id;

          return (
            <section
              key={cat.id}
              className={
                "overflow-hidden rounded-2xl border bg-white " +
                (cat.ativa ? "border-[#E8E3DF]" : "border-dashed border-[#D0C9C4] opacity-80")
              }
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E8E3DF] bg-[#FAF9F5]/80 px-4 py-3">
                {emEdicao ? (
                  <div className="flex flex-1 flex-wrap items-center gap-2">
                    <input
                      value={editCatNome}
                      onChange={(e) => setEditCatNome(e.target.value)}
                      className="rounded-lg border border-[#76152F] bg-white px-2.5 py-1 text-sm font-semibold outline-none"
                    />
                    <select
                      value={editCatIcone}
                      onChange={(e) => setEditCatIcone(e.target.value)}
                      className="rounded-lg border border-[#E8E3DF] bg-white px-2 py-1 text-xs"
                    >
                      {ICONES_CATEGORIA.map((ic) => (
                        <option key={ic.id} value={ic.id}>
                          {ic.nome}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => salvarEdicaoCategoria(cat.id)}
                      className="rounded-lg bg-[#76152F] px-3 py-1 text-xs font-semibold text-white"
                    >
                      Salvar
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditandoCatId(null)}
                      className="text-xs font-medium text-[#66615F]"
                    >
                      Cancelar
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <Icone size={17} className="text-[#D6A51D]" />
                    <h3 className="font-display text-lg font-semibold text-[#76152F]">{cat.nome}</h3>
                    {!cat.ativa && (
                      <span className="rounded bg-[#66615F]/15 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-[#66615F]">
                        Oculta
                      </span>
                    )}
                    <span className="text-xs text-[#66615F]">({cat.produtos.length})</span>
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => moverCategoria(idx, -1)}
                    disabled={idx === 0}
                    title="Mover para cima"
                    className="rounded-lg border border-[#E8E3DF] bg-white p-1.5 text-[#66615F] hover:text-[#171717] disabled:opacity-30"
                  >
                    <ArrowUp size={13} />
                  </button>
                  <button
                    type="button"
                    onClick={() => moverCategoria(idx, 1)}
                    disabled={idx === categorias.length - 1}
                    title="Mover para baixo"
                    className="rounded-lg border border-[#E8E3DF] bg-white p-1.5 text-[#66615F] hover:text-[#171717] disabled:opacity-30"
                  >
                    <ArrowDown size={13} />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEditandoCatId(cat.id);
                      setEditCatNome(cat.nome);
                      setEditCatIcone(cat.icone);
                    }}
                    title="Renomear categoria"
                    className="rounded-lg border border-[#E8E3DF] bg-white p-1.5 text-[#66615F] hover:text-[#76152F]"
                  >
                    <Pencil size={13} />
                  </button>
                  <button
                    type="button"
                    onClick={() => alternarCategoria(cat)}
                    title={cat.ativa ? "Ocultar categoria" : "Mostrar categoria"}
                    className="rounded-lg border border-[#E8E3DF] bg-white p-1.5 text-[#66615F] hover:text-[#171717]"
                  >
                    {cat.ativa ? <Eye size={13} /> : <EyeOff size={13} />}
                  </button>
                  <button
                    type="button"
                    onClick={() => excluirCategoria(cat)}
                    title="Excluir categoria"
                    className="rounded-lg border border-[#E8E3DF] bg-white p-1.5 text-[#66615F] hover:text-[#B42318]"
                  >
                    <Trash2 size={13} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setModalProduto({ aberto: true, categoriaPadraoId: cat.id, produto: null })}
                    className="cd-dourado-gradiente ml-1 inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-bold text-[#2B1500]"
                  >
                    <Plus size={13} />
                    Produto
                  </button>
                </div>
              </div>

              {cat.produtos.length === 0 ? (
                <div className="px-4 py-6 text-center text-xs text-[#66615F]">
                  Nenhum produto nesta categoria ainda.
                </div>
              ) : (
                <div className="divide-y divide-[#E8E3DF]">
                  {cat.produtos.map((prod) => {
                    const precoMin =
                      prod.variacoes.length > 0 ? Math.min(...prod.variacoes.map((v) => v.preco)) : prod.preco;
                    return (
                      <div key={prod.id} className="flex flex-wrap items-center gap-3 px-4 py-3">
                        {prod.foto ? (
                          <img
                            src={prod.foto}
                            alt=""
                            className={
                              "h-14 w-14 shrink-0 rounded-xl object-cover ring-1 ring-[#E8E3DF] " +
                              (!prod.disponivel ? "opacity-45 grayscale" : "")
                            }
                          />
                        ) : (
                          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-[#FAF9F5] text-[10px] text-[#66615F] ring-1 ring-[#E8E3DF]">
                            Sem foto
                          </div>
                        )}

                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <p className="text-sm font-semibold text-[#171717]">{prod.nome}</p>
                            {!prod.disponivel && (
                              <span className="rounded bg-[#B42318]/10 px-1.5 py-0.5 text-[10px] font-semibold text-[#B42318]">
                                Pausado
                              </span>
                            )}
                            {prod.tags.map((t) => (
                              <TagProduto key={t} tag={t} />
                            ))}
                          </div>
                          {prod.descricao && (
                            <p className="mt-0.5 line-clamp-1 text-xs text-[#66615F]">{prod.descricao}</p>
                          )}
                          <p className="mt-1 text-xs font-semibold tabular-nums text-[#76152F]">
                            {prod.variacoes.length > 0
                              ? `a partir de ${brl(precoMin)} (${prod.variacoes.length} tamanhos)`
                              : brl(precoMin)}
                            {prod.gruposComplemento.length > 0 && (
                              <span className="ml-2 font-normal text-[#66615F]">
                                · {prod.gruposComplemento.length} grupo(s) de adicionais
                              </span>
                            )}
                          </p>
                        </div>

                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => alternarProduto(prod)}
                            className={
                              "rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors " +
                              (prod.disponivel
                                ? "border-[#16856A]/30 bg-[#16856A]/8 text-[#16856A] hover:bg-[#16856A]/15"
                                : "border-[#E8E3DF] bg-[#FAF9F5] text-[#66615F] hover:text-[#171717]")
                            }
                          >
                            {prod.disponivel ? "Ativo" : "Pausado"}
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setModalProduto({ aberto: true, categoriaPadraoId: prod.categoriaId, produto: prod })
                            }
                            aria-label={`Editar ${prod.nome}`}
                            className="rounded-lg border border-[#E8E3DF] p-2 text-[#66615F] hover:border-[#76152F]/40 hover:text-[#76152F]"
                          >
                            <Pencil size={14} />
                          </button>
                          <button
                            type="button"
                            onClick={() => excluirProduto(prod)}
                            aria-label={`Excluir ${prod.nome}`}
                            className="rounded-lg border border-[#E8E3DF] p-2 text-[#66615F] hover:border-[#B42318]/40 hover:text-[#B42318]"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          );
        })}
      </div>

      {modalProduto.aberto && (
        <ModalProduto
          categorias={categorias}
          categoriaPadraoId={modalProduto.categoriaPadraoId}
          produtoEdicao={modalProduto.produto}
          onFechar={() => setModalProduto({ aberto: false, categoriaPadraoId: "", produto: null })}
          onSalvar={salvarProduto}
        />
      )}
    </div>
  );
}
