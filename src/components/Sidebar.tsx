"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home,
  BarChart3,
  FilePlus2,
  Sparkles,
  DatabaseCheck,
} from "lucide-react";

const navItems = [
  {
    href: "/",
    label: "Bienvenida",
    sublabel: "Visión y diagnóstico",
    icon: Home,
  },
  {
    href: "/dashboard",
    label: "Dashboard Integral",
    sublabel: "KPIs, Riesgo y Segmentos",
    icon: BarChart3,
  },
  {
    href: "/registro",
    label: "Captura Limpia",
    sublabel: "Formularios validados",
    icon: FilePlus2,
  },
  {
    href: "/recomendaciones",
    label: "Recomendaciones IA",
    sublabel: "Motor de grafos Neo4j",
    icon: Sparkles,
  },
];

// DESPUÉS
export function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();

  return (
    <aside className="w-72 min-h-screen bg-[#120929] border-r border-[#2B1959] flex flex-col justify-between p-5 relative overflow-hidden shrink-0">
      {/* Trazo decorativo curvo estilo ACTHO en el fondo */}
      <svg
        className="absolute -bottom-12 -right-12 w-56 h-56 text-[#FF5500]/15 pointer-events-none"
        viewBox="0 0 200 200"
        fill="none"
      >
        <path
          d="M20 160 C 60 40, 140 180, 180 30"
          stroke="currentColor"
          strokeWidth="18"
          strokeLinecap="round"
        />
      </svg>

      <div className="relative z-10">
        {/* Logo ACTHO recreado con su tipografía bicolor */}
        <Link href="/" className="block px-2 py-3 mb-6 border-b border-[#2B1959]">
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-extrabold tracking-tight text-white">
              ac<span className="text-[#FF5500] italic">th</span>o
            </span>
            <span className="text-[10px] leading-tight text-purple-200/80 font-medium">
              Asociación Colombiana
              <br />
              de <span className="text-[#FF5500]">Talento Humano</span>
            </span>
          </div>
          <div className="mt-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#3B00B9]/50 border border-[#5B21B6] text-[11px] font-semibold text-[#00D4FF]">
            <span>Tablero Integral 2027</span>
          </div>
        </Link>

        {/* Navegación principal */}
        <nav className="space-y-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`group flex items-center gap-3.5 px-3.5 py-3 rounded-xl transition-all duration-200 ${
                  isActive
                    ? "bg-gradient-to-r from-[#4A00E0] to-[#3B00B9] text-white shadow-lg shadow-[#3B00B9]/40 border border-[#FF5500]/60"
                    : "text-purple-200/70 hover:text-white hover:bg-[#1E1042]"
                }`}
              >
                <div
                  className={`p-2 rounded-lg transition-colors ${
                    isActive
                      ? "bg-[#FF5500] text-white"
                      : "bg-[#1E1042] text-purple-300 group-hover:text-[#FF5500]"
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                </div>

                <div>
                  <p className="text-sm font-semibold leading-none">
                    {item.label}
                  </p>
                  <p
                    className={`text-[11px] mt-1 ${
                      isActive ? "text-purple-100" : "text-purple-300/50"
                    }`}
                  >
                    {item.sublabel}
                  </p>
                </div>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Tarjeta inferior de estado de infraestructura */}
      <div className="relative z-10 p-4 rounded-xl bg-[#1A0D3B]/90 border border-[#341E6B] backdrop-blur-sm">
        <div className="flex items-center gap-2 text-xs font-semibold text-white">
          <DatabaseCheck className="w-4 h-4 text-[#00D4FF]" />
          <span>Ecosistema Conectado</span>
        </div>
        <div className="mt-2.5 space-y-1.5 text-[11px] text-purple-200/80">
          <p className="flex items-center justify-between">
            <span>PostgreSQL + FastAPI</span>
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          </p>
          <p className="flex items-center justify-between">
            <span>Neo4j Graph Engine</span>
            <span className="w-2 h-2 rounded-full bg-[#FF5500]" />
          </p>
        </div>
      </div>
    </aside>
  );
}