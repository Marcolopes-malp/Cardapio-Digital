import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";

import "@fontsource/inter/400.css";
import "@fontsource/inter/500.css";
import "@fontsource/inter/600.css";
import "@fontsource/inter/700.css";
import "@fontsource/plus-jakarta-sans/600.css";
import "@fontsource/plus-jakarta-sans/700.css";
import "@fontsource/plus-jakarta-sans/800.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "Good Plate · Cardápio Digital",
  description: "Good Plate — Marmitas & Marmitas Fitness. Comida boa. Vida leve. Peça direto no WhatsApp.",
  icons: {
    icon: [{ url: "/goodplate.png", sizes: "512x512", type: "image/png" }],
    apple: [{ url: "/goodplate.png", sizes: "512x512", type: "image/png" }],
  },
};

export const viewport: Viewport = {
  themeColor: "#153D13",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR">
      <body className="antialiased">{children}</body>
    </html>
  );
}
