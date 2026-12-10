import { NextResponse } from "next/server";
import { estaAutenticadoAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  const autenticado = await estaAutenticadoAdmin();
  return NextResponse.json({ autenticado });
}
