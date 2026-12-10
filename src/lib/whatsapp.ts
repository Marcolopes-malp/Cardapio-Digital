import { brl, normalizarWhatsapp } from "@/lib/format";
import type { FormaPagamento, ItemCarrinho, TipoPedido } from "@/types/cardapio";

export interface DadosEnvioPedido {
  nomeEstabelecimento: string;
  whatsappEstabelecimento: string;
  itens: ItemCarrinho[];
  tipoPedido: TipoPedido;
  nomeCliente: string;
  mesa?: string;
  endereco?: string;
  complementoEndereco?: string;
  formaPagamento: FormaPagamento;
  trocoPara?: string;
  obsGeral?: string;
  taxaEntrega: number;
}

export function calcularPrecoUnitario(item: ItemCarrinho): number {
  const base = item.variacao ? item.variacao.preco : item.produto.preco;
  const extras = item.complementos.reduce((soma, c) => soma + c.preco, 0);
  return base + extras;
}

export function calcularSubtotal(itens: ItemCarrinho[]): number {
  return itens.reduce((soma, item) => soma + calcularPrecoUnitario(item) * item.qtd, 0);
}

export function montarMensagemPedido(dados: DadosEnvioPedido): string {
  const subtotal = calcularSubtotal(dados.itens);
  const taxa = dados.tipoPedido === "entrega" ? dados.taxaEntrega : 0;
  const total = subtotal + taxa;

  const linhas: string[] = [
    `*Novo Pedido — ${dados.nomeEstabelecimento}*`,
    "",
    `*Cliente:* ${dados.nomeCliente.trim()}`,
  ];

  if (dados.tipoPedido === "mesa") {
    linhas.push(`*Atendimento:* Na mesa${dados.mesa?.trim() ? ` (Mesa ${dados.mesa.trim()})` : ""}`);
  } else if (dados.tipoPedido === "retirada") {
    linhas.push("*Atendimento:* Retirada no balcão");
  } else {
    linhas.push("*Atendimento:* Entrega");
    if (dados.endereco?.trim()) {
      linhas.push(`*Endereço:* ${dados.endereco.trim()}`);
    }
    if (dados.complementoEndereco?.trim()) {
      linhas.push(`*Complemento / Ref.:* ${dados.complementoEndereco.trim()}`);
    }
  }

  linhas.push("", "*Itens do pedido:*");

  for (const item of dados.itens) {
    const unitario = calcularPrecoUnitario(item);
    const variacaoTexto = item.variacao ? ` (${item.variacao.nome})` : "";
    linhas.push(`• ${item.qtd}x *${item.produto.nome}${variacaoTexto}* — ${brl(unitario * item.qtd)}`);

    if (item.complementos.length > 0) {
      const listaComp = item.complementos
        .map((c) => (c.preco > 0 ? `${c.nome} (+${brl(c.preco)})` : c.nome))
        .join(", ");
      linhas.push(`   _Adicionais:_ ${listaComp}`);
    }
    if (item.obs?.trim()) {
      linhas.push(`   _Obs.:_ ${item.obs.trim()}`);
    }
  }

  linhas.push("");
  if (taxa > 0) {
    linhas.push(`Subtotal: ${brl(subtotal)}`);
    linhas.push(`Taxa de entrega: ${brl(taxa)}`);
  }
  linhas.push(`*Total: ${brl(total)}*`);

  const trocoTexto =
    dados.formaPagamento === "Dinheiro" && dados.trocoPara?.trim() ? ` (troco para ${dados.trocoPara.trim()})` : "";
  linhas.push(`*Pagamento:* ${dados.formaPagamento}${trocoTexto}`);

  if (dados.obsGeral?.trim()) {
    linhas.push("", `*Observação geral:* ${dados.obsGeral.trim()}`);
  }

  return linhas.join("\n");
}

export function gerarLinkWhatsapp(whatsapp: string, mensagem: string): string {
  const numero = normalizarWhatsapp(whatsapp);
  const textoCodificado = encodeURIComponent(mensagem);
  if (!numero) {
    return `https://wa.me/?text=${textoCodificado}`;
  }
  return `https://wa.me/${numero}?text=${textoCodificado}`;
}
