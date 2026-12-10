"use client";

import { useMemo, useState } from "react";
import { Check, Copy, MessageCircle, Minus, Plus, ShoppingBag, Store, Trash2, Truck, Utensils } from "lucide-react";
import { Sheet, estiloCampo, estiloRotulo } from "@/components/ui";
import { brl } from "@/lib/format";
import { calcularPrecoUnitario, calcularSubtotal, gerarLinkWhatsapp, montarMensagemPedido } from "@/lib/whatsapp";
import type { EstabelecimentoPublico, FormaPagamento, ItemCarrinho, TipoPedido } from "@/types/cardapio";

interface CarrinhoSheetProps {
  aberto: boolean;
  onFechar: () => void;
  estabelecimento: EstabelecimentoPublico;
  itens: ItemCarrinho[];
  mesaInicial?: string;
  onAlterarQtd: (chave: string, delta: number) => void;
  onRemover: (chave: string) => void;
  onLimpar: () => void;
}

const FORMAS_PAGAMENTO: FormaPagamento[] = ["Pix", "Cartão", "Dinheiro"];

export function CarrinhoSheet({
  aberto,
  onFechar,
  estabelecimento,
  itens,
  mesaInicial,
  onAlterarQtd,
  onRemover,
  onLimpar,
}: CarrinhoSheetProps) {
  const tiposDisponiveis = useMemo<TipoPedido[]>(() => {
    const lista: TipoPedido[] = [];
    if (estabelecimento.aceitaMesa) lista.push("mesa");
    if (estabelecimento.aceitaRetirada) lista.push("retirada");
    if (estabelecimento.aceitaEntrega) lista.push("entrega");
    return lista.length > 0 ? lista : ["retirada"];
  }, [estabelecimento.aceitaEntrega, estabelecimento.aceitaMesa, estabelecimento.aceitaRetirada]);

  const tipoPadrao: TipoPedido =
    mesaInicial && tiposDisponiveis.includes("mesa") ? "mesa" : (tiposDisponiveis[0] ?? "retirada");

  const [tipoPedido, setTipoPedido] = useState<TipoPedido>(tipoPadrao);
  const [nomeCliente, setNomeCliente] = useState("");
  const [mesa, setMesa] = useState(mesaInicial ?? "");
  const [endereco, setEndereco] = useState("");
  const [complementoEndereco, setComplementoEndereco] = useState("");
  const [formaPagamento, setFormaPagamento] = useState<FormaPagamento>("Pix");
  const [trocoPara, setTrocoPara] = useState("");
  const [obsGeral, setObsGeral] = useState("");
  const [erro, setErro] = useState<string | null>(null);
  const [copiado, setCopiado] = useState(false);
  const [enviado, setEnviado] = useState(false);

  const tipoEfetivo = tiposDisponiveis.includes(tipoPedido) ? tipoPedido : tipoPadrao;
  const subtotal = calcularSubtotal(itens);
  const taxaEntrega = tipoEfetivo === "entrega" ? estabelecimento.taxaEntrega : 0;
  const total = subtotal + taxaEntrega;

  const validarEConstruirMensagem = (): string | null => {
    if (!estabelecimento.aberto) {
      setErro("No momento estamos fechados para novos pedidos.");
      return null;
    }
    if (itens.length === 0) {
      setErro("Adicione ao menos um item na sacola.");
      return null;
    }
    if (!nomeCliente.trim()) {
      setErro("Informe seu nome para identificarmos o pedido.");
      return null;
    }
    if (tipoEfetivo === "mesa" && !mesa.trim()) {
      setErro("Informe o número da mesa.");
      return null;
    }
    if (tipoEfetivo === "entrega" && !endereco.trim()) {
      setErro("Informe o endereço completo para entrega.");
      return null;
    }

    setErro(null);
    return montarMensagemPedido({
      nomeEstabelecimento: estabelecimento.nome,
      whatsappEstabelecimento: estabelecimento.whatsapp,
      itens,
      tipoPedido: tipoEfetivo,
      nomeCliente,
      mesa,
      endereco,
      complementoEndereco,
      formaPagamento,
      trocoPara,
      obsGeral,
      taxaEntrega: estabelecimento.taxaEntrega,
    });
  };

  const enviarNoWhatsapp = () => {
    const mensagem = validarEConstruirMensagem();
    if (!mensagem) return;
    const link = gerarLinkWhatsapp(estabelecimento.whatsapp, mensagem);
    window.open(link, "_blank", "noopener,noreferrer");
    setEnviado(true);
  };

  const copiarMensagem = async () => {
    const mensagem = validarEConstruirMensagem();
    if (!mensagem) return;
    try {
      await navigator.clipboard.writeText(mensagem);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2500);
    } catch {
      setErro("Não foi possível copiar automaticamente. Tente enviar direto no WhatsApp.");
    }
  };

  return (
    <Sheet aberto={aberto} onFechar={onFechar} titulo="Sua sacola">
      {itens.length === 0 ? (
        <div className="py-10 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#FFF6DF] text-[#56851F]">
            <ShoppingBag size={22} />
          </div>
          <p className="font-display mt-3 text-sm font-bold text-[#153D13]">Sua sacola está vazia</p>
          <p className="mt-1 text-xs text-[#5A6557]">Escolha os pratos no cardápio para montar seu pedido.</p>
        </div>
      ) : (
        <div className="space-y-5 pt-2">
          {/* Lista de itens */}
          <div className="space-y-2.5">
            {itens.map((item) => {
              const unitario = calcularPrecoUnitario(item);
              return (
                <div key={item.chave} className="rounded-xl border border-[#E7E1CF] bg-[#FFF6DF]/45 p-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#263024]">
                        {item.produto.nome}
                        {item.variacao && <span className="font-normal text-[#5A6557]"> · {item.variacao.nome}</span>}
                      </p>
                      {item.complementos.length > 0 && (
                        <p className="mt-0.5 text-[11px] text-[#5A6557]">
                          + {item.complementos.map((c) => c.nome).join(", ")}
                        </p>
                      )}
                      {item.obs && <p className="mt-0.5 text-[11px] italic text-[#5A6557]">“{item.obs}”</p>}
                    </div>
                    <p className="shrink-0 text-sm font-bold tabular-nums text-[#56851F]">{brl(unitario * item.qtd)}</p>
                  </div>

                  <div className="mt-2.5 flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => onRemover(item.chave)}
                      className="inline-flex items-center gap-1 text-[11px] font-medium text-[#5A6557] hover:text-[#C93B2B]"
                    >
                      <Trash2 size={12} />
                      Remover
                    </button>
                    <div className="flex items-center gap-2 rounded-lg border border-[#E7E1CF] bg-[#FFFDFA] px-1.5 py-0.5">
                      <button
                        type="button"
                        onClick={() => onAlterarQtd(item.chave, -1)}
                        aria-label="Diminuir quantidade"
                        className="rounded p-1 text-[#153D13] hover:bg-[#FFF6DF]"
                      >
                        <Minus size={13} />
                      </button>
                      <span className="min-w-5 text-center text-xs font-bold tabular-nums text-[#153D13]">
                        {item.qtd}
                      </span>
                      <button
                        type="button"
                        onClick={() => onAlterarQtd(item.chave, 1)}
                        aria-label="Aumentar quantidade"
                        className="rounded p-1 text-[#153D13] hover:bg-[#FFF6DF]"
                      >
                        <Plus size={13} />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Como deseja receber */}
          <div>
            <span className={estiloRotulo}>Como deseja receber?</span>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {tiposDisponiveis.includes("mesa") && (
                <button
                  type="button"
                  onClick={() => setTipoPedido("mesa")}
                  className={
                    "flex flex-col items-center gap-1 rounded-xl border px-2 py-2.5 text-xs font-semibold transition-all " +
                    (tipoEfetivo === "mesa"
                      ? "border-[#56851F] bg-[#FFF6DF] text-[#153D13]"
                      : "border-[#E7E1CF] bg-[#FFFDFA] text-[#5A6557] hover:border-[#56851F]/45")
                  }
                >
                  <Utensils size={16} />
                  Na mesa
                </button>
              )}
              {tiposDisponiveis.includes("retirada") && (
                <button
                  type="button"
                  onClick={() => setTipoPedido("retirada")}
                  className={
                    "flex flex-col items-center gap-1 rounded-xl border px-2 py-2.5 text-xs font-semibold transition-all " +
                    (tipoEfetivo === "retirada"
                      ? "border-[#56851F] bg-[#FFF6DF] text-[#153D13]"
                      : "border-[#E7E1CF] bg-[#FFFDFA] text-[#5A6557] hover:border-[#56851F]/45")
                  }
                >
                  <Store size={16} />
                  Retirada
                </button>
              )}
              {tiposDisponiveis.includes("entrega") && (
                <button
                  type="button"
                  onClick={() => setTipoPedido("entrega")}
                  className={
                    "flex flex-col items-center gap-1 rounded-xl border px-2 py-2.5 text-xs font-semibold transition-all " +
                    (tipoEfetivo === "entrega"
                      ? "border-[#56851F] bg-[#FFF6DF] text-[#153D13]"
                      : "border-[#E7E1CF] bg-[#FFFDFA] text-[#5A6557] hover:border-[#56851F]/45")
                  }
                >
                  <Truck size={16} />
                  Entrega
                </button>
              )}
            </div>
          </div>

          {/* Dados do cliente */}
          <div className="space-y-3">
            <div>
              <label htmlFor="cliente-nome" className={estiloRotulo}>
                Seu nome *
              </label>
              <input
                id="cliente-nome"
                value={nomeCliente}
                onChange={(e) => setNomeCliente(e.target.value)}
                placeholder="Ex.: Maria Silva"
                className={estiloCampo}
              />
            </div>

            {tipoEfetivo === "mesa" && (
              <div>
                <label htmlFor="cliente-mesa" className={estiloRotulo}>
                  Número da mesa *
                </label>
                <input
                  id="cliente-mesa"
                  value={mesa}
                  onChange={(e) => setMesa(e.target.value)}
                  placeholder="Ex.: 05"
                  className={estiloCampo}
                />
              </div>
            )}

            {tipoEfetivo === "entrega" && (
              <>
                <div>
                  <label htmlFor="cliente-endereco" className={estiloRotulo}>
                    Endereço de entrega *
                  </label>
                  <input
                    id="cliente-endereco"
                    value={endereco}
                    onChange={(e) => setEndereco(e.target.value)}
                    placeholder="Rua, número e bairro"
                    className={estiloCampo}
                  />
                </div>
                <div>
                  <label htmlFor="cliente-comp" className={estiloRotulo}>
                    Complemento / Ponto de referência
                  </label>
                  <input
                    id="cliente-comp"
                    value={complementoEndereco}
                    onChange={(e) => setComplementoEndereco(e.target.value)}
                    placeholder="Apto, bloco, portão verde..."
                    className={estiloCampo}
                  />
                </div>
              </>
            )}

            <div>
              <span className={estiloRotulo}>Pagamento na hora</span>
              <div className="mt-2 grid grid-cols-3 gap-2">
                {FORMAS_PAGAMENTO.map((forma) => (
                  <button
                    key={forma}
                    type="button"
                    onClick={() => setFormaPagamento(forma)}
                    className={
                      "rounded-xl border py-2 text-xs font-semibold transition-all " +
                      (formaPagamento === forma
                        ? "border-[#153D13] bg-[#153D13] text-[#FFFDFA] shadow-sm"
                        : "border-[#E7E1CF] bg-[#FFFDFA] text-[#5A6557] hover:border-[#56851F]/45")
                    }
                  >
                    {forma}
                  </button>
                ))}
              </div>
            </div>

            {formaPagamento === "Dinheiro" && (
              <div>
                <label htmlFor="cliente-troco" className={estiloRotulo}>
                  Precisa de troco para quanto?
                </label>
                <input
                  id="cliente-troco"
                  value={trocoPara}
                  onChange={(e) => setTrocoPara(e.target.value)}
                  placeholder="Ex.: R$ 100,00 (deixe vazio se não precisar)"
                  className={estiloCampo}
                />
              </div>
            )}

            <div>
              <label htmlFor="cliente-obs" className={estiloRotulo}>
                Observação geral (opcional)
              </label>
              <textarea
                id="cliente-obs"
                rows={2}
                value={obsGeral}
                onChange={(e) => setObsGeral(e.target.value)}
                placeholder="Ex.: trazer guardanapos, caprichar no molho..."
                className={estiloCampo}
              />
            </div>
          </div>

          {/* Totais */}
          <div className="space-y-1.5 rounded-xl border border-[#E7E1CF] bg-[#FFF6DF]/65 p-3.5 text-sm">
            <div className="flex justify-between text-xs text-[#5A6557]">
              <span>Subtotal</span>
              <span className="tabular-nums">{brl(subtotal)}</span>
            </div>
            {tipoEfetivo === "entrega" && (
              <div className="flex justify-between text-xs text-[#5A6557]">
                <span>Taxa de entrega</span>
                <span className="tabular-nums">{taxaEntrega > 0 ? brl(taxaEntrega) : "Grátis"}</span>
              </div>
            )}
            <div className="flex justify-between border-t border-[#E7E1CF] pt-2 text-base font-bold text-[#263024]">
              <span>Total</span>
              <span className="tabular-nums text-[#153D13]">{brl(total)}</span>
            </div>
          </div>

          {!estabelecimento.aberto && (
            <p className="rounded-xl border border-[#C93B2B]/25 bg-[#C93B2B]/10 px-3 py-2 text-xs font-medium text-[#C93B2B]">
              O estabelecimento está fechado no momento. Você pode consultar o cardápio e voltar no horário de
              funcionamento.
            </p>
          )}

          {erro && (
            <p className="rounded-xl border border-[#C93B2B]/25 bg-[#C93B2B]/10 px-3 py-2 text-xs font-medium text-[#C93B2B]">
              {erro}
            </p>
          )}

          {enviado && (
            <div className="rounded-xl border border-[#56851F]/35 bg-[#56851F]/10 px-3.5 py-3 text-xs text-[#153D13]">
              <p className="font-semibold">WhatsApp aberto com seu pedido pronto!</p>
              <p className="mt-0.5">
                Basta tocar em <strong>Enviar</strong> no WhatsApp para confirmar com o estabelecimento.
              </p>
              <button
                type="button"
                onClick={() => {
                  onLimpar();
                  setEnviado(false);
                  onFechar();
                }}
                className="mt-2 font-semibold underline underline-offset-2"
              >
                Limpar sacola e começar novo pedido
              </button>
            </div>
          )}

          <div className="space-y-2">
            <button
              type="button"
              onClick={enviarNoWhatsapp}
              disabled={!estabelecimento.aberto}
              className="cd-cta-gradiente flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3.5 text-sm font-extrabold text-[#153D13] transition-all disabled:cursor-not-allowed disabled:opacity-50"
            >
              <MessageCircle size={18} strokeWidth={2.4} />
              Enviar pedido no WhatsApp · {brl(total)}
            </button>

            <button
              type="button"
              onClick={copiarMensagem}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#E7E1CF] bg-[#FFFDFA] px-4 py-2.5 text-xs font-semibold text-[#5A6557] transition-colors hover:border-[#56851F]/45 hover:text-[#153D13]"
            >
              {copiado ? <Check size={14} className="text-[#56851F]" /> : <Copy size={14} />}
              {copiado ? "Resumo copiado!" : "Copiar resumo do pedido"}
            </button>
          </div>
        </div>
      )}
    </Sheet>
  );
}
