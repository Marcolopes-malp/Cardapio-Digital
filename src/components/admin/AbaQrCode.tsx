"use client";

import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { Check, Copy, Download, Printer, QrCode } from "lucide-react";
import { estiloCampo, estiloRotulo } from "@/components/ui";
import type { EstabelecimentoPublico } from "@/types/cardapio";

/* eslint-disable @next/next/no-img-element -- imagens data URL geradas pelo pacote qrcode */

interface ItemQrMesa {
  numero: number;
  url: string;
  imagem: string;
}

export function AbaQrCode({ estabelecimento }: { estabelecimento: EstabelecimentoPublico }) {
  const [urlBase, setUrlBase] = useState(() => (typeof window !== "undefined" ? window.location.origin : ""));
  const [qrGeral, setQrGeral] = useState<string>("");
  const [copiado, setCopiado] = useState(false);

  const [mesaInicio, setMesaInicio] = useState("1");
  const [mesaFim, setMesaFim] = useState("8");
  const [mesasQr, setMesasQr] = useState<ItemQrMesa[]>([]);
  const [gerandoMesas, setGerandoMesas] = useState(false);

  useEffect(() => {
    if (!urlBase) return;
    let ativo = true;
    QRCode.toDataURL(urlBase, {
      width: 512,
      margin: 2,
      errorCorrectionLevel: "M",
      color: { dark: "#153D13", light: "#FFFDFA" },
    }).then((dataUrl) => {
      if (ativo) setQrGeral(dataUrl);
    });
    return () => {
      ativo = false;
    };
  }, [urlBase]);

  const copiarLink = async () => {
    if (!urlBase) return;
    await navigator.clipboard.writeText(urlBase);
    setCopiado(true);
    setTimeout(() => setCopiado(false), 2000);
  };

  const baixarQrGeral = () => {
    if (!qrGeral) return;
    const link = document.createElement("a");
    link.href = qrGeral;
    link.download = `qrcode-cardapio-${estabelecimento.nome.toLowerCase().replace(/\s+/g, "-")}.png`;
    link.click();
  };

  const gerarQrMesas = async () => {
    if (!urlBase) return;
    const ini = Math.max(1, Number(mesaInicio) || 1);
    const fim = Math.min(ini + 39, Math.max(ini, Number(mesaFim) || ini));
    setGerandoMesas(true);
    try {
      const numeros = Array.from({ length: fim - ini + 1 }, (_, i) => ini + i);
      const gerados = await Promise.all(
        numeros.map(async (numero) => {
          const url = `${urlBase}/?mesa=${numero}`;
          const imagem = await QRCode.toDataURL(url, {
            width: 360,
            margin: 1,
            errorCorrectionLevel: "M",
            color: { dark: "#153D13", light: "#FFFDFA" },
          });
          return { numero, url, imagem };
        }),
      );
      setMesasQr(gerados);
    } finally {
      setGerandoMesas(false);
    }
  };

  return (
    <div className="space-y-6">
      <style>{`
        @media print {
          body * { visibility: hidden; }
          #folha-impressao-qr, #folha-impressao-qr * { visibility: visible; }
          #folha-impressao-qr {
            position: absolute;
            inset: 0;
            width: 100%;
            background: #fffdfa;
            padding: 8mm;
          }
          .nao-imprimir { display: none !important; }
        }
      `}</style>

      <section className="rounded-2xl border border-[#E7E1CF] bg-[#FFFDFA] p-5 shadow-xs">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
          <div className="flex flex-col items-center rounded-2xl border border-[#E7E1CF] bg-[#FFF6DF]/60 p-4">
            {qrGeral ? (
              <img src={qrGeral} alt="QR Code do Cardápio" className="h-44 w-44 rounded-lg bg-[#FFFDFA] p-1" />
            ) : (
              <div className="grid h-44 w-44 place-items-center text-xs text-[#5A6557]">Gerando...</div>
            )}
            <span className="mt-2 text-[10px] font-bold uppercase tracking-[0.18em] text-[#153D13]">
              Cardápio Digital
            </span>
          </div>

          <div className="flex-1 space-y-3">
            <div>
              <h3 className="font-display text-xl font-bold text-[#153D13]">Link & QR Code Geral</h3>
              <p className="mt-1 text-xs leading-relaxed text-[#5A6557]">
                Use este link na bio do Instagram, no WhatsApp ou imprima o QR Code para colar no balcão e na vitrine.
              </p>
            </div>

            <div>
              <label htmlFor="url-cardapio" className={estiloRotulo}>
                Endereço do cardápio (ajuste se estiver em outro domínio)
              </label>
              <input
                id="url-cardapio"
                value={urlBase}
                onChange={(e) => setUrlBase(e.target.value)}
                className={estiloCampo}
              />
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={copiarLink}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#E7E1CF] bg-[#FFFDFA] px-3.5 py-2 text-xs font-semibold text-[#263024] hover:border-[#56851F]/50 hover:text-[#153D13]"
              >
                {copiado ? <Check size={14} className="text-[#56851F]" /> : <Copy size={14} />}
                {copiado ? "Link copiado!" : "Copiar link"}
              </button>
              <button
                type="button"
                onClick={baixarQrGeral}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#153D13] px-3.5 py-2 text-xs font-semibold text-[#FFFDFA] hover:bg-[#244F17]"
              >
                <Download size={14} />
                Baixar PNG
              </button>
            </div>
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-[#E7E1CF] bg-[#FFFDFA] p-5 shadow-xs">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h3 className="font-display text-xl font-bold text-[#153D13]">Folha de QR Codes por Mesa (A4)</h3>
            <p className="mt-1 text-xs text-[#5A6557]">
              Cada QR Code já abre o cardápio identificando o número da mesa automaticamente no pedido do WhatsApp.
            </p>
          </div>

          <div className="flex flex-wrap items-end gap-2.5">
            <div>
              <label htmlFor="mesa-ini" className={estiloRotulo}>
                De
              </label>
              <input
                id="mesa-ini"
                type="number"
                min={1}
                value={mesaInicio}
                onChange={(e) => setMesaInicio(e.target.value)}
                className="mt-1 w-20 rounded-xl border border-[#E7E1CF] bg-[#FFFDFA] px-3 py-2 text-center text-sm text-[#263024]"
              />
            </div>
            <div>
              <label htmlFor="mesa-fim" className={estiloRotulo}>
                Até
              </label>
              <input
                id="mesa-fim"
                type="number"
                min={1}
                value={mesaFim}
                onChange={(e) => setMesaFim(e.target.value)}
                className="mt-1 w-20 rounded-xl border border-[#E7E1CF] bg-[#FFFDFA] px-3 py-2 text-center text-sm text-[#263024]"
              />
            </div>
            <button
              type="button"
              onClick={gerarQrMesas}
              disabled={gerandoMesas}
              className="cd-cta-gradiente inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-extrabold text-[#153D13]"
            >
              <QrCode size={14} />
              {gerandoMesas ? "Gerando..." : "Gerar folha"}
            </button>
            {mesasQr.length > 0 && (
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#153D13] px-4 py-2.5 text-xs font-semibold text-[#FFFDFA] hover:bg-[#244F17]"
              >
                <Printer size={14} />
                Imprimir A4
              </button>
            )}
          </div>
        </div>

        {mesasQr.length > 0 && (
          <div id="folha-impressao-qr" className="mt-6">
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
              {mesasQr.map((mesa) => (
                <div
                  key={mesa.numero}
                  className="break-inside-avoid rounded-2xl border-2 border-[#E7E1CF] bg-[#FFFDFA] p-4 text-center"
                >
                  <img
                    src={estabelecimento.logo || "/goodplate.png"}
                    alt={estabelecimento.nome}
                    className="mx-auto mb-1.5 h-12 w-12 rounded-full object-cover"
                  />
                  <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#56851F]">
                    {estabelecimento.nome}
                  </p>
                  <p className="font-display mt-1 text-2xl font-extrabold text-[#153D13]">Mesa {mesa.numero}</p>
                  <img src={mesa.imagem} alt={`QR Code Mesa ${mesa.numero}`} className="mx-auto my-2.5 h-36 w-36" />
                  <p className="text-[11px] leading-snug text-[#5A6557]">
                    Aponte a câmera do celular para abrir o cardápio e fazer seu pedido.
                  </p>
                  <div className="mt-3 h-1.5 rounded-full bg-gradient-to-r from-[#153D13] via-[#56851F] to-[#FFD21A]" />
                </div>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
