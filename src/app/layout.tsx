import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { LayoutShell } from "@/components/LayoutShell";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

export const metadata: Metadata = {
  title: "ACTHO | Tablero Integral de Afiliados y Recomendaciones",
  description:
    "Asociación Colombiana de Talento Humano y Organizacional - Gestión de retención, NPS y analítica",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es" className="dark">
      <body
        className={`${jakarta.className} bg-[#0B061A] text-white antialiased selection:bg-[#FF5500] selection:text-white`}
      >
        <LayoutShell>{children}</LayoutShell>
      </body>
    </html>
  );
}