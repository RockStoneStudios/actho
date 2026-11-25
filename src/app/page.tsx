import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  FileCheck2,
  Sparkles,
  ShieldAlert,
  Users,
  Database,
  CheckCircle2,
  AlertTriangle,
} from "lucide-react";

const modules = [
  {
    href: "/dashboard",
    title: "Dashboard Integral",
    description:
      "KPIs ejecutivos de retención, NPS global, semáforo de riesgo de cartera y exportación de segmentos.",
    badge: "Analítica en Tiempo Real",
    icon: BarChart3,
    accent: "from-[#4A00E0] to-[#3B00B9]",
    iconBg: "bg-[#FF5500]",
  },
  {
    href: "/registro",
    title: "Captura Limpia",
    description:
      "Formularios validados para afiliados, asistencias a experiencias y encuestas NPS sin duplicados ni errores.",
    badge: "Fuente Única de Verdad",
    icon: FileCheck2,
    accent: "from-[#2B097A] to-[#1D0754]",
    iconBg: "bg-[#00D4FF] text-[#0B061A]",
  },
  {
    href: "/recomendaciones",
    title: "Recomendaciones IA",
    description:
      "Motor basado en grafos (Neo4j) que sugiere experiencias y conexiones clave según afinidad y riesgo.",
    badge: "Graph Engine",
    icon: Sparkles,
    accent: "from-[#2B097A] to-[#1D0754]",
    iconBg: "bg-[#FF5500]",
  },
];

const transformations = [
  {
    before: "Múltiples archivos Excel sueltos sin llave única",
    after: "Base relacional centralizada en PostgreSQL con validación estricta",
  },
  {
    before: "Seguimiento reactivo cuando el afiliado ya no renueva",
    after: "Semáforo de Riesgo preventivo (30 / 60 / 90 días) por ejecutiva",
  },
  {
    before: "Invitaciones masivas genéricas a eventos",
    after: "Segmentación inteligente y recomendaciones personalizadas en Neo4j",
  },
];

export default function HomePage() {
  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-10">
      {/* Hero Banner estilo ACTHO */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#3B00B9] via-[#2D008F] to-[#16073B] border border-[#5B21B6]/50 p-8 md:p-12 shadow-2xl">
        {/* Curva decorativa naranja característica de ACTHO */}
        <svg
          className="absolute -right-16 -top-16 w-96 h-96 text-[#FF5500] opacity-25 pointer-events-none"
          viewBox="0 0 300 300"
          fill="none"
        >
          <path
            d="M40 260 C 90 60, 220 240, 270 30"
            stroke="currentColor"
            strokeWidth="28"
            strokeLinecap="round"
          />
        </svg>

        <div className="relative z-10 max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15 backdrop-blur-md text-xs font-semibold text-[#00D4FF] mb-6">
            <span className="w-2 h-2 rounded-full bg-[#FF5500] animate-ping" />
            <span>Ecosistema de Inteligencia de Afiliados · 2027</span>
          </div>

          <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight text-white leading-tight">
            Sentimos el pulso de la comunidad.{" "}
            <span className="text-[#FF5500]">Lo convertimos en acción.</span>
          </h1>

          <p className="mt-4 text-base md:text-lg text-purple-100/85 leading-relaxed">
            Plataforma integral de la{" "}
            <strong className="text-white">
              Asociación Colombiana de Talento Humano y Organizacional
            </strong>{" "}
            para unificar la captura de datos, anticipar riesgos de renovación y
            potenciar el networking entre nuestros 500 afiliados.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-xl bg-[#FF5500] hover:bg-[#e04b00] text-white font-bold text-sm shadow-lg shadow-[#FF5500]/30 transition-all"
            >
              <span>Explorar Dashboard</span>
              <ArrowRight className="w-4 h-4" />
            </Link>

            <Link
              href="/registro"
              className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/20 text-white font-semibold text-sm backdrop-blur-sm transition-all"
            >
              <span>Registrar Nuevo Dato</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Resumen de Escala y Arquitectura */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-[#120929] border border-[#2B1959]">
          <div className="flex items-center justify-between text-purple-300/70 text-xs font-semibold uppercase">
            <span>Comunidad Activa</span>
            <Users className="w-4 h-4 text-[#00D4FF]" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-white">500+</p>
          <p className="mt-1 text-xs text-purple-200/60">
            Organizaciones afiliadas en seguimiento
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-[#120929] border border-[#2B1959]">
          <div className="flex items-center justify-between text-purple-300/70 text-xs font-semibold uppercase">
            <span>Control Preventivo</span>
            <ShieldAlert className="w-4 h-4 text-[#FF5500]" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-white">30/60/90d</p>
          <p className="mt-1 text-xs text-purple-200/60">
            Alertas tempranas de vencimiento y NPS
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-[#120929] border border-[#2B1959]">
          <div className="flex items-center justify-between text-purple-300/70 text-xs font-semibold uppercase">
            <span>Fuente de Verdad</span>
            <Database className="w-4 h-4 text-emerald-400" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-white">PostgreSQL</p>
          <p className="mt-1 text-xs text-purple-200/60">
            Validación vía FastAPI + SQLModel
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-[#120929] border border-[#2B1959]">
          <div className="flex items-center justify-between text-purple-300/70 text-xs font-semibold uppercase">
            <span>Afinidad y Conexión</span>
            <Sparkles className="w-4 h-4 text-[#FF5500]" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-white">Neo4j</p>
          <p className="mt-1 text-xs text-purple-200/60">
            Recomendaciones por similitud de red
          </p>
        </div>
      </section>

      {/* Accesos Directos a los 3 Módulos */}
      <section className="space-y-4">
        <div>
          <h2 className="text-xl font-bold text-white">
            Módulos de la Plataforma
          </h2>
          <p className="text-sm text-purple-200/65">
            Selecciona un frente de trabajo para operar o analizar la gestión de
            ACTHO
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {modules.map((mod) => {
            const Icon = mod.icon;
            return (
              <Link
                key={mod.href}
                href={mod.href}
                className={`group relative flex flex-col justify-between p-6 rounded-2xl bg-gradient-to-b ${mod.accent} border border-[#341E6B] hover:border-[#FF5500] transition-all duration-200 shadow-lg`}
              >
                <div>
                  <div className="flex items-center justify-between mb-5">
                    <div
                      className={`p-3 rounded-xl ${mod.iconBg} text-white shadow-md`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-white/10 text-purple-100">
                      {mod.badge}
                    </span>
                  </div>

                  <h3 className="text-lg font-bold text-white group-hover:text-[#FF5500] transition-colors">
                    {mod.title}
                  </h3>
                  <p className="mt-2 text-sm text-purple-100/75 leading-relaxed">
                    {mod.description}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-white/10 flex items-center justify-between text-xs font-bold text-[#00D4FF]">
                  <span>Ingresar al módulo</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Diagnóstico: De Excel dispersos a Plataforma Unificada */}
      <section className="p-6 md:p-8 rounded-2xl bg-[#120929] border border-[#2B1959]">
        <div className="mb-6">
          <span className="text-xs font-bold uppercase tracking-wider text-[#FF5500]">
            Transformación Operativa
          </span>
          <h2 className="text-xl font-bold text-white mt-1">
            ¿Qué resolvemos frente a la gestión anterior?
          </h2>
        </div>

        <div className="space-y-3">
          {transformations.map((item, idx) => (
            <div
              key={idx}
              className="grid grid-cols-1 md:grid-cols-2 gap-3 p-4 rounded-xl bg-[#1A0D3B]/70 border border-[#2E1A63]"
            >
              <div className="flex items-start gap-3 text-sm text-purple-200/70">
                <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <span>{item.before}</span>
              </div>
              <div className="flex items-start gap-3 text-sm font-medium text-white">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>{item.after}</span>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}