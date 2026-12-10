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
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#76152F]/8 text-[#76152F]">
            <ShoppingBag size={22} />
          </div>
          <p className="mt-3 text-sm font-semibold text-[#171717]">Sua sacola está vazia</p>
          <p className="mt-1 text-xs text-[#66615F]">Escolha os pratos no cardápio para montar seu pedido.</p>
        </div>
      ) : (
        <div className="space-y-5 pt-2">
          {/* Lista de itens */}
          <div className="space-y-2.5">
            {itens.map((item) => {
              const unitario = calcularPrecoUnitario(item);
              return (
                <div key={item.chave} className="rounded-xl border border-[#E8E3DF] bg-[#FAF9F5]/70 p-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#171717]">
                        {item.produto.nome}
                        {item.variacao && <span className="font-normal text-[#66615F]"> · {item.variacao.nome}</span>}
                      </p>
                      {item.complementos.length > 0 && (
                        <p className="mt-0.5 text-[11px] text-[#66615F]">
                          + {item.complementos.map((c) => c.nome).join(", ")}
                        </p>
                      )}
                      {item.obs && <p className="mt-0.5 text-[11px] italic text-[#66615F]">“{item.obs}”</p>}
                    </div>
                    <p className="shrink-0 text-sm font-semibold tabular-nums text-[#76152F]">
                      {brl(unitario * item.qtd)}
                    </p>
                  </div>

                  <div className="mt-2.5 flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => onRemover(item.chave)}
                      className="inline-flex items-center gap-1 text-[11px] font-medium text-[#66615F] hover:text-[#B42318]"
                    >
                      <Trash2 size={12} />
                      Remover
                    </button>
                    <div className="flex items-center gap-2 rounded-lg border border-[#E8E3DF] bg-white px-1.5 py-0.5">
                      <button
                        type="button"
                        onClick={() => onAlterarQtd(item.chave, -1)}
                        aria-label="Diminuir quantidade"
                        className="rounded p-1 text-[#76152F] hover:bg-[#76152F]/8"
                      >
                        <Minus size={13} />
                      </button>
                      <span className="min-w-5 text-center text-xs font-semibold tabular-nums">{item.qtd}</span>
                      <button
                        type="button"
                        onClick={() => onAlterarQtd(item.chave, 1)}
                        aria-label="Aumentar quantidade"
                        className="rounded p-1 text-[#76152F] hover:bg-[#76152F]/8"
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
                    "flex flex-col items-center gap-1 rounded-xl border px-2 py-2.5 text-xs font-semibold transition-colors " +
                    (tipoEfetivo === "mesa"
                      ? "border-[#76152F] bg-[#76152F]/8 text-[#76152F]"
                      : "border-[#E8E3DF] bg-white text-[#66615F]")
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
                    "flex flex-col items-center gap-1 rounded-xl border px-2 py-2.5 text-xs font-semibold transition-colors " +
                    (tipoEfetivo === "retirada"
                      ? "border-[#76152F] bg-[#76152F]/8 text-[#76152F]"
                      : "border-[#E8E3DF] bg-white text-[#66615F]")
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
                    "flex flex-col items-center gap-1 rounded-xl border px-2 py-2.5 text-xs font-semibold transition-colors " +
                    (tipoEfetivo === "entrega"
                      ? "border-[#76152F] bg-[#76152F]/8 text-[#76152F]"
                      : "border-[#E8E3DF] bg-white text-[#66615F]")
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
                    placeholder="Apto, bloco, portão azul..."
                    className={estiloCampo}
                  />
                </div>
              </>
            )}

            {/* Pagamento combinado na entrega / balcão */}
            <div>
              <span className={estiloRotulo}>Pagamento na hora</span>
              <div className="mt-2 grid grid-cols-3 gap-2">
                {FORMAS_PAGAMENTO.map((forma) => (
                  <button
                    key={forma}
                    type="button"
                    onClick={() => setFormaPagamento(forma)}
                    className={
                      "rounded-xl border py-2 text-xs font-semibold transition-colors " +
                      (formaPagamento === forma
                        ? "border-[#76152F] bg-[#76152F] text-white"
                        : "border-[#E8E3DF] bg-white text-[#66615F]")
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
          <div className="space-y-1.5 rounded-xl border border-[#E8E3DF] bg-[#FAF9F5] p-3.5 text-sm">
            <div className="flex justify-between text-xs text-[#66615F]">
              <span>Subtotal</span>
              <span className="tabular-nums">{brl(subtotal)}</span>
            </div>
            {tipoEfetivo === "entrega" && (
              <div className="flex justify-between text-xs text-[#66615F]">
                <span>Taxa de entrega</span>
                <span className="tabular-nums">{taxaEntrega > 0 ? brl(taxaEntrega) : "Grátis"}</span>
              </div>
            )}
            <div className="flex justify-between border-t border-[#E8E3DF] pt-2 text-base font-bold text-[#171717]">
              <span>Total</span>
              <span className="tabular-nums text-[#76152F]">{brl(total)}</span>
            </div>
          </div>

          {!estabelecimento.aberto && (
            <p className="rounded-xl border border-[#B42318]/25 bg-[#B42318]/8 px-3 py-2 text-xs font-medium text-[#B42318]">
              O estabelecimento está fechado no momento. Você pode consultar o cardápio e voltar no horário de
              funcionamento.
            </p>
          )}

          {erro && (
            <p className="rounded-xl border border-[#B42318]/25 bg-[#B42318]/8 px-3 py-2 text-xs font-medium text-[#B42318]">
              {erro}
            </p>
          )}

          {enviado && (
            <div className="rounded-xl border border-[#16856A]/30 bg-[#16856A]/10 px-3.5 py-3 text-xs text-[#126853]">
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
              className="cd-dourado-gradiente flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3.5 text-sm font-bold text-[#2B1500] shadow-sm transition-all disabled:cursor-not-allowed disabled:opacity-50"
            >
              <MessageCircle size={18} strokeWidth={2.2} />
              Enviar pedido no WhatsApp · {brl(total)}
            </button>

            <button
              type="button"
              onClick={copiarMensagem}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#E8E3DF] bg-white px-4 py-2.5 text-xs font-semibold text-[#66615F] transition-colors hover:border-[#76152F]/35 hover:text-[#171717]"
            >
              {copiado ? <Check size={14} className="text-[#16856A]" /> : <Copy size={14} />}
              {copiado ? "Resumo copiado!" : "Copiar resumo do pedido"}
            </button>
          </div>
        </div>
      )}
    </Sheet>
  );
}
