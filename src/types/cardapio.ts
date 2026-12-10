export const TAGS_DISPONIVEIS = ["Mais pedido", "Promoção", "Novidade", "Vegetariano", "Picante", "Serve 2"] as const;

export type ProdutoTag = (typeof TAGS_DISPONIVEIS)[number];

export const ICONES_CATEGORIA = [
  { id: "entradas", nome: "Entradas" },
  { id: "pizzas", nome: "Pizzas" },
  { id: "massas", nome: "Massas" },
  { id: "lanches", nome: "Lanches" },
  { id: "pratos", nome: "Pratos" },
  { id: "carnes", nome: "Carnes" },
  { id: "bebidas", nome: "Bebidas" },
  { id: "cafes", nome: "Cafés" },
  { id: "sobremesas", nome: "Sobremesas" },
  { id: "combos", nome: "Combos" },
] as const;

export interface EstabelecimentoPublico {
  id: string;
  nome: string;
  subtitulo: string;
  categoria: string;
  whatsapp: string;
  endereco: string;
  horario: string;
  aberto: boolean;
  taxaEntrega: number;
  aceitaMesa: boolean;
  aceitaRetirada: boolean;
  aceitaEntrega: boolean;
  mensagemBoasVindas: string;
  logo: string | null;
  capa: string | null;
}

export interface OpcaoComplementoDTO {
  id: string;
  nome: string;
  preco: number;
  ordem: number;
}

export interface GrupoComplementoDTO {
  id: string;
  nome: string;
  obrigatorio: boolean;
  min: number;
  max: number;
  ordem: number;
  opcoes: OpcaoComplementoDTO[];
}

export interface VariacaoDTO {
  id: string;
  nome: string;
  preco: number;
  ordem: number;
}

export interface ProdutoDTO {
  id: string;
  categoriaId: string;
  nome: string;
  descricao: string;
  preco: number;
  foto: string | null;
  porcao: string | null;
  tags: ProdutoTag[];
  disponivel: boolean;
  ordem: number;
  variacoes: VariacaoDTO[];
  gruposComplemento: GrupoComplementoDTO[];
}

export interface CategoriaDTO {
  id: string;
  nome: string;
  icone: string;
  ordem: number;
  ativa: boolean;
  produtos: ProdutoDTO[];
}

export interface CardapioPublicoDTO {
  estabelecimento: EstabelecimentoPublico;
  categorias: CategoriaDTO[];
}

export interface ItemCarrinho {
  chave: string;
  produto: ProdutoDTO;
  qtd: number;
  variacao?: VariacaoDTO;
  complementos: OpcaoComplementoDTO[];
  obs?: string;
}

export type TipoPedido = "mesa" | "retirada" | "entrega";
export type FormaPagamento = "Pix" | "Cartão" | "Dinheiro";
