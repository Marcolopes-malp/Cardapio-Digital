"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import { Plus, Trash2, Upload, X } from "lucide-react";
import { estiloCampo, estiloRotulo } from "@/components/ui";
import { gerarId, lerImagemComprimida } from "@/lib/storage";
import { TAGS_DISPONIVEIS, type CategoriaDTO, type ProdutoDTO, type ProdutoTag } from "@/types/cardapio";

/* eslint-disable @next/next/no-img-element -- preview de foto do produto */

interface VariacaoForm {
  nome: string;
  preco: string;
}

interface OpcaoForm {
  nome: string;
  preco: string;
}

interface GrupoForm {
  nome: string;
  obrigatorio: boolean;
  max: string;
  opcoes: OpcaoForm[];
}

interface ModalProdutoProps {
  categorias: CategoriaDTO[];
  categoriaPadraoId: string;
  produtoEdicao: ProdutoDTO | null;
  onFechar: () => void;
  onSalvar: (produto: ProdutoDTO) => void;
}

export function ModalProduto({ categorias, categoriaPadraoId, produtoEdicao, onFechar, onSalvar }: ModalProdutoProps) {
  const [nome, setNome] = useState(produtoEdicao?.nome ?? "");
  const [categoriaId, setCategoriaId] = useState(produtoEdicao?.categoriaId ?? categoriaPadraoId);
  const [descricao, setDescricao] = useState(produtoEdicao?.descricao ?? "");
  const [preco, setPreco] = useState(produtoEdicao ? String(produtoEdicao.preco) : "");
  const [porcao, setPorcao] = useState(produtoEdicao?.porcao ?? "");
  const [foto, setFoto] = useState<string | null>(produtoEdicao?.foto ?? null);
  const [tags, setTags] = useState<ProdutoTag[]>(produtoEdicao?.tags ?? []);
  const [disponivel, setDisponivel] = useState(produtoEdicao?.disponivel ?? true);

  const [variacoes, setVariacoes] = useState<VariacaoForm[]>(
    produtoEdicao?.variacoes.map((v) => ({ nome: v.nome, preco: String(v.preco) })) ?? [],
  );

  const [grupos, setGrupos] = useState<GrupoForm[]>(
    produtoEdicao?.gruposComplemento.map((g) => ({
      nome: g.nome,
      obrigatorio: g.obrigatorio,
      max: String(g.max),
      opcoes: g.opcoes.map((o) => ({ nome: o.nome, preco: String(o.preco) })),
    })) ?? [],
  );

  const [enviandoFoto, setEnviandoFoto] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  const alternarTag = (tag: ProdutoTag) => {
    setTags((atual) => (atual.includes(tag) ? atual.filter((t) => t !== tag) : [...atual, tag]));
  };

  const carregarFotoLocal = async (e: ChangeEvent<HTMLInputElement>) => {
    const arquivo = e.target.files?.[0];
    if (!arquivo) return;
    setEnviandoFoto(true);
    setErro(null);
    try {
      const dataUrl = await lerImagemComprimida(arquivo, 720);
      setFoto(dataUrl);
    } catch {
      setErro("Não foi possível carregar esta imagem. Use JPG, PNG ou WebP.");
    } finally {
      setEnviandoFoto(false);
    }
  };

  const salvar = (e: FormEvent) => {
    e.preventDefault();
    if (!nome.trim()) {
      setErro("Informe o nome do produto.");
      return;
    }

    const variacoesLimpas = variacoes
      .filter((v) => v.nome.trim())
      .map((v, idx) => ({
        id: gerarId("var"),
        nome: v.nome.trim(),
        preco: Math.max(0, Number(v.preco.replace(",", ".")) || 0),
        ordem: idx,
      }));

    const precoNum = Number(preco.replace(",", "."));
    if (variacoesLimpas.length === 0 && (!Number.isFinite(precoNum) || precoNum < 0)) {
      setErro("Informe um preço válido (ou adicione variações de tamanho).");
      return;
    }

    const precoFinal =
      variacoesLimpas.length > 0 ? Math.min(...variacoesLimpas.map((v) => v.preco)) : Math.max(0, precoNum || 0);

    const gruposLimpos = grupos
      .filter((g) => g.nome.trim())
      .map((g, gIdx) => ({
        id: gerarId("grp"),
        nome: g.nome.trim(),
        obrigatorio: g.obrigatorio,
        min: g.obrigatorio ? 1 : 0,
        max: Math.max(1, Number(g.max) || 1),
        ordem: gIdx,
        opcoes: g.opcoes
          .filter((o) => o.nome.trim())
          .map((o, oIdx) => ({
            id: gerarId("op"),
            nome: o.nome.trim(),
            preco: Math.max(0, Number(o.preco.replace(",", ".")) || 0),
            ordem: oIdx,
          })),
      }));

    const produtoMontado: ProdutoDTO = {
      id: produtoEdicao?.id ?? gerarId("prod"),
      categoriaId,
      nome: nome.trim(),
      descricao: descricao.trim(),
      preco: precoFinal,
      foto,
      porcao: porcao.trim() || null,
      tags,
      disponivel,
      ordem: produtoEdicao?.ordem ?? 999,
      variacoes: variacoesLimpas,
      gruposComplemento: gruposLimpos,
    };

    onSalvar(produtoMontado);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/50 p-4 backdrop-blur-[2px]"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onFechar();
      }}
    >
      <div className="flex max-h-[90dvh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#E2E8F0] px-5 py-4">
          <h2 className="font-display text-xl font-bold text-[#0F172A]">
            {produtoEdicao ? "Editar produto" : "Novo produto"}
          </h2>
          <button
            type="button"
            onClick={onFechar}
            aria-label="Fechar modal"
            className="rounded-lg p-1.5 text-[#64748B] hover:bg-[#F1F5F9]"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={salvar} className="flex-1 space-y-5 overflow-y-auto px-5 py-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="prod-nome" className={estiloRotulo}>
                Nome do item *
              </label>
              <input
                id="prod-nome"
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                placeholder="Ex.: Pizza Margherita"
                className={estiloCampo}
              />
            </div>

            <div>
              <label htmlFor="prod-cat" className={estiloRotulo}>
                Categoria *
              </label>
              <select
                id="prod-cat"
                value={categoriaId}
                onChange={(e) => setCategoriaId(e.target.value)}
                className={estiloCampo}
              >
                {categorias.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.nome}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="prod-preco" className={estiloRotulo}>
                Preço base (R$) {variacoes.length > 0 ? "(automático pelas variações)" : "*"}
              </label>
              <input
                id="prod-preco"
                type="text"
                inputMode="decimal"
                value={preco}
                onChange={(e) => setPreco(e.target.value)}
                placeholder="Ex.: 39.90"
                disabled={variacoes.length > 0}
                className={estiloCampo + (variacoes.length > 0 ? " opacity-60" : "")}
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="prod-desc" className={estiloRotulo}>
                Descrição
              </label>
              <textarea
                id="prod-desc"
                rows={2}
                value={descricao}
                onChange={(e) => setDescricao(e.target.value)}
                placeholder="Ingredientes, preparo ou destaque do prato..."
                className={estiloCampo}
              />
            </div>

            <div>
              <label htmlFor="prod-porcao" className={estiloRotulo}>
                Porção / Rendimento (opcional)
              </label>
              <input
                id="prod-porcao"
                value={porcao}
                onChange={(e) => setPorcao(e.target.value)}
                placeholder="Ex.: 350ml, Serve 2, 6 unidades"
                className={estiloCampo}
              />
            </div>

            <div className="flex items-end pb-1">
              <label className="flex cursor-pointer items-center gap-2.5 text-sm font-medium text-[#0F172A]">
                <input
                  type="checkbox"
                  checked={disponivel}
                  onChange={(e) => setDisponivel(e.target.checked)}
                  className="h-4 w-4 accent-[#2563EB]"
                />
                Disponível para pedidos agora
              </label>
            </div>
          </div>

          <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5">
            <span className={estiloRotulo}>Foto do item</span>
            <div className="mt-2.5 flex flex-wrap items-center gap-3">
              {foto ? (
                <div className="relative">
                  <img src={foto} alt="Preview" className="h-20 w-20 rounded-xl object-cover ring-1 ring-[#E2E8F0]" />
                  <button
                    type="button"
                    onClick={() => setFoto(null)}
                    aria-label="Remover foto"
                    className="absolute -right-2 -top-2 rounded-full bg-[#E11D48] p-1 text-white shadow"
                  >
                    <X size={11} />
                  </button>
                </div>
              ) : (
                <div className="flex h-20 w-20 items-center justify-center rounded-xl border border-dashed border-[#CBD5E1] bg-white text-[11px] text-[#64748B]">
                  Sem foto
                </div>
              )}

              <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-2 text-xs font-semibold text-[#0F172A] hover:border-[#93C5FD]">
                <Upload size={14} className="text-[#2563EB]" />
                {enviandoFoto ? "Processando..." : "Escolher foto (JPG/PNG/WebP)"}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={carregarFotoLocal}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          <div>
            <span className={estiloRotulo}>Selos / Destaques</span>
            <div className="mt-2 flex flex-wrap gap-2">
              {TAGS_DISPONIVEIS.map((tag) => {
                const ativa = tags.includes(tag);
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => alternarTag(tag)}
                    className={
                      "rounded-full border px-3 py-1 text-xs font-semibold transition-colors " +
                      (ativa
                        ? "border-[#2563EB] bg-[#2563EB] text-white"
                        : "border-[#E2E8F0] bg-white text-[#64748B] hover:border-[#93C5FD]")
                    }
                  >
                    {tag}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2.5 rounded-xl border border-[#E2E8F0] p-3.5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#0F172A]">Tamanhos / Variações</p>
                <p className="text-[11px] text-[#64748B]">Ex.: Broto, Média, Grande (cada uma com seu preço)</p>
              </div>
              <button
                type="button"
                onClick={() => setVariacoes((v) => [...v, { nome: "", preco: "" }])}
                className="inline-flex items-center gap-1 rounded-lg border border-[#BFDBFE] bg-[#EFF6FF] px-2.5 py-1 text-xs font-semibold text-[#1D4ED8]"
              >
                <Plus size={13} />
                Adicionar
              </button>
            </div>

            {variacoes.map((v, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <input
                  value={v.nome}
                  onChange={(e) =>
                    setVariacoes((lista) =>
                      lista.map((item, i) => (i === idx ? { ...item, nome: e.target.value } : item)),
                    )
                  }
                  placeholder="Nome (ex.: Grande 8 fatias)"
                  className="flex-1 rounded-lg border border-[#E2E8F0] px-3 py-2 text-xs outline-none focus:border-[#2563EB]"
                />
                <input
                  value={v.preco}
                  onChange={(e) =>
                    setVariacoes((lista) =>
                      lista.map((item, i) => (i === idx ? { ...item, preco: e.target.value } : item)),
                    )
                  }
                  placeholder="Preço"
                  inputMode="decimal"
                  className="w-24 rounded-lg border border-[#E2E8F0] px-3 py-2 text-xs outline-none focus:border-[#2563EB]"
                />
                <button
                  type="button"
                  onClick={() => setVariacoes((lista) => lista.filter((_, i) => i !== idx))}
                  className="rounded-lg p-2 text-[#64748B] hover:bg-[#F8FAFC] hover:text-[#E11D48]"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>

          <div className="space-y-3 rounded-xl border border-[#E2E8F0] p-3.5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#0F172A]">Adicionais / Complementos</p>
                <p className="text-[11px] text-[#64748B]">Ex.: Borda recheada, Ponto da carne, Extras</p>
              </div>
              <button
                type="button"
                onClick={() =>
                  setGrupos((g) => [
                    ...g,
                    { nome: "", obrigatorio: false, max: "1", opcoes: [{ nome: "", preco: "0" }] },
                  ])
                }
                className="inline-flex items-center gap-1 rounded-lg border border-[#BFDBFE] bg-[#EFF6FF] px-2.5 py-1 text-xs font-semibold text-[#1D4ED8]"
              >
                <Plus size={13} />
                Novo grupo
              </button>
            </div>

            {grupos.map((grupo, gIdx) => (
              <div key={gIdx} className="space-y-2.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3">
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    value={grupo.nome}
                    onChange={(e) =>
                      setGrupos((lista) => lista.map((g, i) => (i === gIdx ? { ...g, nome: e.target.value } : g)))
                    }
                    placeholder="Nome do grupo (ex.: Borda)"
                    className="min-w-[160px] flex-1 rounded-lg border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs outline-none focus:border-[#2563EB]"
                  />
                  <label className="flex items-center gap-1.5 text-xs text-[#0F172A]">
                    <input
                      type="checkbox"
                      checked={grupo.obrigatorio}
                      onChange={(e) =>
                        setGrupos((lista) =>
                          lista.map((g, i) => (i === gIdx ? { ...g, obrigatorio: e.target.checked } : g)),
                        )
                      }
                      className="accent-[#2563EB]"
                    />
                    Obrigatório
                  </label>
                  <label className="flex items-center gap-1 text-xs text-[#64748B]">
                    Máx:
                    <input
                      type="number"
                      min={1}
                      max={20}
                      value={grupo.max}
                      onChange={(e) =>
                        setGrupos((lista) => lista.map((g, i) => (i === gIdx ? { ...g, max: e.target.value } : g)))
                      }
                      className="w-14 rounded-lg border border-[#E2E8F0] bg-white px-2 py-1 text-center text-xs"
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() => setGrupos((lista) => lista.filter((_, i) => i !== gIdx))}
                    className="rounded-lg p-1.5 text-[#64748B] hover:text-[#E11D48]"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>

                <div className="space-y-1.5 pl-2">
                  {grupo.opcoes.map((op, oIdx) => (
                    <div key={oIdx} className="flex items-center gap-2">
                      <input
                        value={op.nome}
                        onChange={(e) =>
                          setGrupos((lista) =>
                            lista.map((g, i) =>
                              i === gIdx
                                ? {
                                    ...g,
                                    opcoes: g.opcoes.map((o, j) => (j === oIdx ? { ...o, nome: e.target.value } : o)),
                                  }
                                : g,
                            ),
                          )
                        }
                        placeholder="Opção (ex.: Catupiry)"
                        className="flex-1 rounded-lg border border-[#E2E8F0] bg-white px-2.5 py-1.5 text-xs outline-none focus:border-[#2563EB]"
                      />
                      <input
                        value={op.preco}
                        onChange={(e) =>
                          setGrupos((lista) =>
                            lista.map((g, i) =>
                              i === gIdx
                                ? {
                                    ...g,
                                    opcoes: g.opcoes.map((o, j) => (j === oIdx ? { ...o, preco: e.target.value } : o)),
                                  }
                                : g,
                            ),
                          )
                        }
                        placeholder="+ R$"
                        inputMode="decimal"
                        className="w-20 rounded-lg border border-[#E2E8F0] bg-white px-2.5 py-1.5 text-xs outline-none focus:border-[#2563EB]"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setGrupos((lista) =>
                            lista.map((g, i) =>
                              i === gIdx ? { ...g, opcoes: g.opcoes.filter((_, j) => j !== oIdx) } : g,
                            ),
                          )
                        }
                        className="rounded p-1 text-[#64748B] hover:text-[#E11D48]"
                      >
                        <X size={13} />
                      </button>
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() =>
                      setGrupos((lista) =>
                        lista.map((g, i) =>
                          i === gIdx ? { ...g, opcoes: [...g.opcoes, { nome: "", preco: "0" }] } : g,
                        ),
                      )
                    }
                    className="text-[11px] font-semibold text-[#2563EB] hover:underline"
                  >
                    + Adicionar opção
                  </button>
                </div>
              </div>
            ))}
          </div>

          {erro && (
            <p className="rounded-xl border border-[#FECDD3] bg-[#FFF1F2] px-3 py-2 text-xs font-medium text-[#E11D48]">
              {erro}
            </p>
          )}

          <div className="flex items-center justify-end gap-2 border-t border-[#E2E8F0] pt-4">
            <button
              type="button"
              onClick={onFechar}
              className="rounded-xl border border-[#E2E8F0] px-4 py-2.5 text-xs font-semibold text-[#64748B] hover:bg-[#F8FAFC]"
            >
              Cancelar
            </button>
            <button type="submit" className="cd-cta-gradiente rounded-xl px-5 py-2.5 text-xs font-bold text-white">
              {produtoEdicao ? "Salvar alterações" : "Criar produto"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
