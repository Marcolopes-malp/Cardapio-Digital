import { createHmac, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

export const COOKIE_SESSAO = "cardapio_digital_admin";
const DURACAO_SESSAO_MS = 1000 * 60 * 60 * 24 * 7; // 7 dias

const obterSegredo = (): string => process.env.SESSION_SECRET || "cardapio-digital-dev-secret-local-2026";

export function hashSenha(senha: string): string {
  const salt = randomBytes(16).toString("hex");
  const derivada = scryptSync(senha, salt, 64).toString("hex");
  return `${salt}:${derivada}`;
}

export function verificarSenha(senha: string, armazenada: string): boolean {
  const [salt, hashOriginal] = armazenada.split(":");
  if (!salt || !hashOriginal) return false;
  const derivada = scryptSync(senha, salt, 64);
  const original = Buffer.from(hashOriginal, "hex");
  if (derivada.length !== original.length) return false;
  return timingSafeEqual(derivada, original);
}

export function criarTokenSessao(): string {
  const expiraEm = Date.now() + DURACAO_SESSAO_MS;
  const payload = `admin:${expiraEm}`;
  const assinatura = createHmac("sha256", obterSegredo()).update(payload).digest("hex");
  return `${payload}.${assinatura}`;
}

export function verificarTokenSessao(token?: string | null): boolean {
  if (!token) return false;
  const partes = token.split(".");
  if (partes.length !== 2) return false;
  const [payload, assinaturaRecebida] = partes;
  if (!payload || !assinaturaRecebida) return false;

  const assinaturaEsperada = createHmac("sha256", obterSegredo()).update(payload).digest("hex");
  const bufRecebida = Buffer.from(assinaturaRecebida);
  const bufEsperada = Buffer.from(assinaturaEsperada);
  if (bufRecebida.length !== bufEsperada.length || !timingSafeEqual(bufRecebida, bufEsperada)) {
    return false;
  }

  const [role, expStr] = payload.split(":");
  const expiraEm = Number(expStr);
  if (role !== "admin" || !Number.isFinite(expiraEm)) return false;
  return Date.now() < expiraEm;
}

export async function estaAutenticadoAdmin(): Promise<boolean> {
  const store = await cookies();
  return verificarTokenSessao(store.get(COOKIE_SESSAO)?.value);
}
