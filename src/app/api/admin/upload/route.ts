import { randomBytes } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { NextResponse } from "next/server";
import { estaAutenticadoAdmin } from "@/lib/auth";

const EXTENSOES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

const LIMITE_BYTES = 5 * 1024 * 1024; // 5MB

export async function POST(request: Request) {
  if (!(await estaAutenticadoAdmin())) {
    return NextResponse.json({ erro: "Não autorizado." }, { status: 401 });
  }

  const form = await request.formData().catch(() => null);
  const arquivo = form?.get("arquivo");

  if (!(arquivo instanceof File)) {
    return NextResponse.json({ erro: "Envie uma imagem válida." }, { status: 400 });
  }

  const extensao = EXTENSOES[arquivo.type];
  if (!extensao) {
    return NextResponse.json({ erro: "Formato não suportado. Use JPG, PNG ou WebP." }, { status: 400 });
  }

  if (arquivo.size > LIMITE_BYTES) {
    return NextResponse.json({ erro: "A imagem deve ter no máximo 5 MB." }, { status: 400 });
  }

  const bytes = Buffer.from(await arquivo.arrayBuffer());
  const nomeArquivo = `${Date.now()}-${randomBytes(6).toString("hex")}.${extensao}`;
  const pasta = join(process.cwd(), "public", "uploads");

  await mkdir(pasta, { recursive: true });
  await writeFile(join(pasta, nomeArquivo), bytes);

  return NextResponse.json({ url: `/api/uploads/${nomeArquivo}` }, { status: 201 });
}
