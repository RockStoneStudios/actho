"use client";

import { useState } from "react";
import { Sidebar } from "@/components/Sidebar";
import { Menu, X } from "lucide-react";

export function LayoutShell({ children }: { children: React.ReactNode }) {
  const [menuAbierto, setMenuAbierto] = useState(false);

  return (
    <div className="flex min-h-screen w-full">
      {/* ============ SIDEBAR PC - Solo se ve en md para arriba ============ */}
      <div className="hidden md:block shrink-0">
        <Sidebar />
      </div>

      {/* ============ SIDEBAR CELULAR - Solo cuando le das al botón ============ */}
      {menuAbierto && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          {/* Fondo oscuro para cerrar al dar clic afuera */}
          <div
            className="absolute inset-0 bg-black/70"
            onClick={() => setMenuAbierto(false)}
          />
          {/* El mismo Sidebar, pero encima */}
          <div className="relative z-10 h-full shrink-0">
            <Sidebar onNavigate={() => setMenuAbierto(false)} />
          </div>
          {/* Botón X para cerrar */}
          <button
            onClick={() => setMenuAbierto(false)}
            className="absolute top-4 right-4 z-20 p-2 rounded-full bg-white/10 text-white"
            aria-label="Cerrar menú"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      )}

      {/* ============ CONTENIDO ============ */}
      <main className="flex-1 w-full min-w-0 overflow-y-auto bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-[#230E59]/40 via-[#0B061A] to-[#0B061A]">
        {/* Barra superior solo en celular: Botón hamburguesa + Logo */}
        <div className="md:hidden sticky top-0 z-30 flex items-center gap-3 px-4 py-3 bg-[#0B061A]/90 backdrop-blur border-b border-white/10">
          <button
            onClick={() => setMenuAbierto(true)}
            className="p-2 rounded-lg bg-white/10 text-white"
            aria-label="Abrir menú"
          >
            <Menu className="w-5 h-5" />
          </button>
          <span className="font-extrabold text-sm tracking-widest">ACTHO</span>
          <span className="text- text-white/50">Tablero Integral</span>
        </div>

        <div className="p-4 sm:p-6 md:p-8">{children}</div>
      </main>
    </div>
  );
}