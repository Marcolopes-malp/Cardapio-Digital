import { readFile } from "node:fs/promises";
import { basename, extname, join } from "node:path";
import { NextResponse } from "next/server";

const MIME: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
};

export async function GET(_request: Request, contexto: { params: Promise<{ arquivo: string }> }) {
  const { arquivo } = await contexto.params;
  const seguro = basename(arquivo);
  if (!seguro || seguro !== arquivo || seguro.includes("..")) {
    return NextResponse.json({ erro: "Arquivo inválido." }, { status: 400 });
  }

  const ext = extname(seguro).toLowerCase();
  const contentType = MIME[ext];
  if (!contentType) {
    return NextResponse.json({ erro: "Formato inválido." }, { status: 400 });
  }

  try {
    const caminho = join(process.cwd(), "public", "uploads", seguro);
    const bytes = await readFile(caminho);
    return new NextResponse(bytes, {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch {
    return NextResponse.json({ erro: "Arquivo não encontrado." }, { status: 404 });
  }
}
