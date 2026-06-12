import type { Metadata, Viewport } from "next";
import { site } from "@/config/site";
import "./globals.css";

export const metadata: Metadata = {
  title: `${site.name} — ${site.tagline}`,
  description: site.description,
};

export const viewport: Viewport = {
  themeColor: "#0b0c0f",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Injeta as cores de marca como variáveis CSS (lidas pelo Tailwind/globals).
  const brandVars = {
    "--brand-rgb": site.brand.rgb,
    "--brand-2-rgb": site.brand.rgb2,
  } as React.CSSProperties;

  return (
    <html lang="pt-BR" style={brandVars}>
      <body>{children}</body>
    </html>
  );
}
