import { CARDAPIO_INICIAL } from "@/data/cardapio-inicial";
import type { CardapioPublicoDTO } from "@/types/cardapio";

const CHAVE_CARDAPIO = "cardapio_digital_dados_v1";
const CHAVE_SENHA = "cardapio_digital_senha_v1";
const CHAVE_SESSAO = "cardapio_digital_admin_logado_v1";

export const SENHA_PADRAO = "admin123";

export function clonarCardapioInicial(): CardapioPublicoDTO {
  return JSON.parse(JSON.stringify(CARDAPIO_INICIAL)) as CardapioPublicoDTO;
}

export function lerCardapioLocal(): CardapioPublicoDTO {
  if (typeof window === "undefined") return clonarCardapioInicial();
  try {
    const salvo = window.localStorage.getItem(CHAVE_CARDAPIO);
    if (!salvo) return clonarCardapioInicial();
    const parsed = JSON.parse(salvo) as Partial<CardapioPublicoDTO>;
    if (!parsed?.estabelecimento || !Array.isArray(parsed.categorias)) {
      return clonarCardapioInicial();
    }
    return parsed as CardapioPublicoDTO;
  } catch {
    return clonarCardapioInicial();
  }
}

export function salvarCardapioLocal(dados: CardapioPublicoDTO): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(CHAVE_CARDAPIO, JSON.stringify(dados));
  } catch {
    // Quota excedida: mantém em memória
  }
}

export function restaurarCardapioPadrao(): CardapioPublicoDTO {
  const padrao = clonarCardapioInicial();
  if (typeof window !== "undefined") {
    window.localStorage.removeItem(CHAVE_CARDAPIO);
  }
  return padrao;
}

export function obterSenhaAdmin(): string {
  if (typeof window === "undefined") return SENHA_PADRAO;
  return window.localStorage.getItem(CHAVE_SENHA) || SENHA_PADRAO;
}

export function salvarSenhaAdmin(novaSenha: string): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(CHAVE_SENHA, novaSenha);
}

export function estaLogadoAdmin(): boolean {
  if (typeof window === "undefined") return false;
  return window.sessionStorage.getItem(CHAVE_SESSAO) === "1";
}

export function definirLogadoAdmin(logado: boolean): void {
  if (typeof window === "undefined") return;
  if (logado) {
    window.sessionStorage.setItem(CHAVE_SESSAO, "1");
  } else {
    window.sessionStorage.removeItem(CHAVE_SESSAO);
  }
}

export function gerarId(prefixo: string): string {
  return `${prefixo}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

/** Comprime a imagem localmente para caber com folga no localStorage. */
export async function lerImagemComprimida(arquivo: File, larguraMax = 800): Promise<string> {
  return new Promise((resolve, reject) => {
    const leitor = new FileReader();
    leitor.onerror = () => reject(new Error("Não foi possível ler a imagem."));
    leitor.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("Arquivo de imagem inválido."));
      img.onload = () => {
        const escala = Math.min(1, larguraMax / Math.max(img.width, img.height));
        const largura = Math.max(1, Math.round(img.width * escala));
        const altura = Math.max(1, Math.round(img.height * escala));
        const canvas = document.createElement("canvas");
        canvas.width = largura;
        canvas.height = altura;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(String(leitor.result));
          return;
        }
        ctx.drawImage(img, 0, 0, largura, altura);
        resolve(canvas.toDataURL("image/jpeg", 0.8));
      };
      img.src = String(leitor.result);
    };
    leitor.readAsDataURL(arquivo);
  });
}
