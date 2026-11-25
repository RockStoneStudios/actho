"use client";

import { useState, useMemo } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  CartesianGrid,
} from "recharts";
import {
  Users,
  TrendingUp,
  Award,
  AlertTriangle,
  Download,
  Filter,
  Calendar,
  Sparkles,
  CheckCircle2,
  Clock,
  ArrowUpRight,
} from "lucide-react";
import Link from "next/link";

// --- DATOS DE EJEMPLO (Listos para reemplazar por fetch a FastAPI) ---
const afiliadosMock = [
  {
    nit: "900.123.456-1",
    empresa: "Grupo Argos S.A.",
    ciudad: "Medellín",
    nivel: "Corporativo",
    ejecutiva: "Laura Gómez",
    diasVencimiento: 18,
    nps: 5,
    participaciones: 1,
    riesgo: "Alto",
    contacto: "Camila Restrepo",
    correo: "crestrepo@grupoargos.com",
  },
  {
    nit: "890.900.148-2",
    empresa: "Bancolombia",
    ciudad: "Medellín",
    nivel: "Élite",
    ejecutiva: "Laura Gómez",
    diasVencimiento: 145,
    nps: 9,
    participaciones: 8,
    riesgo: "Bajo",
    contacto: "Andrés Mejía",
    correo: "amejia@bancolombia.com.co",
  },
  {
    nit: "860.002.523-4",
    empresa: "Alpina Productos Alimenticios",
    ciudad: "Bogotá",
    nivel: "Élite",
    ejecutiva: "Carolina Ruiz",
    diasVencimiento: 42,
    nps: 7,
    participaciones: 3,
    riesgo: "Medio",
    contacto: "Diana Vargas",
    correo: "dvargas@alpina.com",
  },
  {
    nit: "890.300.279-1",
    empresa: "Colombina S.A.",
    ciudad: "Cali",
    nivel: "Corporativo",
    ejecutiva: "Sofía Castro",
    diasVencimiento: 25,
    nps: 6,
    participaciones: 0,
    riesgo: "Alto",
    contacto: "Jorge Herrera",
    correo: "jherrera@colombina.com",
  },
  {
    nit: "800.197.268-4",
    empresa: "Sura Asset Management",
    ciudad: "Medellín",
    nivel: "Élite",
    ejecutiva: "Laura Gómez",
    diasVencimiento: 210,
    nps: 10,
    participaciones: 11,
    riesgo: "Bajo",
    contacto: "Natalia Duque",
    correo: "nduque@suram.com.co",
  },
  {
    nit: "860.007.538-2",
    empresa: "Bavaria & CIA",
    ciudad: "Bogotá",
    nivel: "Corporativo",
    ejecutiva: "Carolina Ruiz",
    diasVencimiento: 75,
    nps: 8,
    participaciones: 4,
    riesgo: "Medio",
    contacto: "Carlos Méndez",
    correo: "cmendez@bavaria.co",
  },
];

// DESPUÉS - BIEN, como pide ACTHO
const dataNPS = [
  { nivel: "Conectar", nps: 82, renovacion: 68 },
  { nivel: "Crecer", nps: 90, renovacion: 81 },
  { nivel: "Liderar", nps: 94, renovacion: 88 },
];

const lineasExperienciaData = [
  { name: "Congreso Nacional TH", asistentes: 320, color: "#FF5500" },
  { name: "Laboratorios Liderazgo", asistentes: 210, color: "#4A00E0" },
  { name: "Analítica & People", asistentes: 185, color: "#00D4FF" },
  { name: "Bienestar y Cultura", asistentes: 140, color: "#10B981" },
];

const eventosRecientes = [
  {
    nombre: "Cumbre de Talento & IA 2027",
    linea: "Analítica & People",
    afiliados: 142,
    noAfiliados: 38,
    nps: 84,
  },
  {
    nombre: "Foro Compensación y Salarios",
    linea: "Congreso Nacional TH",
    afiliados: 195,
    noAfiliados: 24,
    nps: 76,
  },
  {
    nombre: "Taller Salud Mental Organizacional",
    linea: "Bienestar y Cultura",
    afiliados: 88,
    noAfiliados: 31,
    nps: 89,
  },
];

type TabType = "ejecutiva" | "cartera" | "eventos" | "segmentos";

export default function DashboardPage() {
  const [activeTab, setActiveTab] = useState<TabType>("ejecutiva");
  const [ciudadFilter, setCiudadFilter] = useState("Todas");
  const [nivelFilter, setNivelFilter] = useState("Todos");
  const [riesgoFilter, setRiesgoFilter] = useState("Todos");

  // Filtrado dinámico de afiliados
  const afiliadosFiltrados = useMemo(() => {
    return afiliadosMock.filter((item) => {
      const matchCiudad =
        ciudadFilter === "Todas" || item.ciudad === ciudadFilter;
      const matchNivel = nivelFilter === "Todos" || item.nivel === nivelFilter;
      const matchRiesgo =
        riesgoFilter === "Todos" || item.riesgo === riesgoFilter;
      return matchCiudad && matchNivel && matchRiesgo;
    });
  }, [ciudadFilter, nivelFilter, riesgoFilter]);

  // Exportación real a CSV para Comunicaciones
  const handleExportCSV = () => {
    const headers = [
      "NIT",
      "Empresa",
      "Ciudad",
      "Nivel",
      "Ejecutiva",
      "Dias_Vencimiento",
      "NPS",
      "Riesgo",
      "Contacto",
      "Correo",
    ];
    const rows = afiliadosFiltrados.map((a) => [
      a.nit,
      `"${a.empresa}"`,
      a.ciudad,
      a.nivel,
      `"${a.ejecutiva}"`,
      a.diasVencimiento,
      a.nps,
      a.riesgo,
      `"${a.contacto}"`,
      a.correo,
    ]);

    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute(
      "download",
      `segmento_actho_${ciudadFilter.toLowerCase()}_${riesgoFilter.toLowerCase()}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const getRiskBadge = (riesgo: string) => {
    if (riesgo === "Alto") {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-rose-500/15 text-rose-400 border border-rose-500/30">
          <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
          Alto
        </span>
      );
    }
    if (riesgo === "Medio") {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-amber-500/15 text-amber-300 border border-amber-500/30">
          <span className="w-2 h-2 rounded-full bg-amber-400" />
          Medio
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
        <span className="w-2 h-2 rounded-full bg-emerald-400" />
        Bajo
      </span>
    );
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-12">
      {/* Cabecera y Filtros Globales */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 p-6 rounded-2xl bg-[#120929] border border-[#2B1959]">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#00D4FF]">
            Analítica y Retención · 2027
          </span>
          <h1 className="text-2xl md:text-3xl font-extrabold text-white mt-1">
            Dashboard Integral de Afiliados
          </h1>
        </div>

        {/* Barra de Filtros */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-purple-300">
            <Filter className="w-4 h-4 text-[#FF5500]" />
            <span>Filtros:</span>
          </div>

          <select
            value={ciudadFilter}
            onChange={(e) => setCiudadFilter(e.target.value)}
            className="px-3 py-2 rounded-xl bg-[#1A0D3B] border border-[#341E6B] text-xs font-medium text-white focus:outline-none focus:border-[#FF5500]"
          >
            <option value="Todas">Ciudad: Todas</option>
            <option value="Medellín">Medellín</option>
            <option value="Bogotá">Bogotá</option>
            <option value="Cali">Cali</option>
          </select>

          <select
            value={nivelFilter}
            onChange={(e) => setNivelFilter(e.target.value)}
            className="px-3 py-2 rounded-xl bg-[#1A0D3B] border border-[#341E6B] text-xs font-medium text-white focus:outline-none focus:border-[#FF5500]"
          >
            <option value="Todos">Nivel: Todos</option>
            <option value="Élite">Élite</option>
            <option value="Corporativo">Corporativo</option>
          </select>

          <select
            value={riesgoFilter}
            onChange={(e) => setRiesgoFilter(e.target.value)}
            className="px-3 py-2 rounded-xl bg-[#1A0D3B] border border-[#341E6B] text-xs font-medium text-white focus:outline-none focus:border-[#FF5500]"
          >
            <option value="Todos">Riesgo: Todos</option>
            <option value="Alto">Riesgo Alto</option>
            <option value="Medio">Riesgo Medio</option>
            <option value="Bajo">Riesgo Bajo</option>
          </select>
        </div>
      </div>

      {/* KPIs Principales (Siempre visibles) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-[#120929] border border-[#2B1959] relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-purple-200/70">
              Afiliados Activos
            </span>
            <div className="p-2 rounded-lg bg-[#3B00B9]/50 text-[#00D4FF]">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <p className="text-3xl font-extrabold text-white mt-3">512</p>
          <p className="text-xs text-emerald-400 mt-1 flex items-center gap-1">
            <ArrowUpRight className="w-3.5 h-3.5" /> +6.4% vs periodo anterior
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-[#120929] border border-[#2B1959]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-purple-200/70">
              Tasa de Renovación
            </span>
            <div className="p-2 rounded-lg bg-emerald-500/15 text-emerald-400">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <p className="text-3xl font-extrabold text-white mt-3">87.5%</p>
          <p className="text-xs text-purple-300/60 mt-1">Meta anual: 90.0%</p>
        </div>

        <div className="p-5 rounded-2xl bg-[#120929] border border-[#2B1959]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-purple-200/70">
              NPS Global ACTHO
            </span>
            <div className="p-2 rounded-lg bg-[#FF5500]/20 text-[#FF5500]">
              <Award className="w-4 h-4" />
            </div>
          </div>
          <p className="text-3xl font-extrabold text-white mt-3">+72</p>
          <p className="text-xs text-[#00D4FF] mt-1">
            78% Promotores · 6% Detractores
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-gradient-to-br from-[#2B0924] to-[#120929] border border-rose-500/40">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-rose-200">
              Cartera en Riesgo Alto
            </span>
            <div className="p-2 rounded-lg bg-rose-500/20 text-rose-400">
              <AlertTriangle className="w-4 h-4" />
            </div>
          </div>
          <p className="text-3xl font-extrabold text-white mt-3">34</p>
          <p className="text-xs text-rose-300/80 mt-1">
            Vencen en &lt;30d o baja asistencia
          </p>
        </div>
      </div>

      {/* Navegación por Pestañas (4 Perfiles de ACTHO) */}
      <div className="flex flex-wrap gap-2 p-1.5 rounded-2xl bg-[#120929] border border-[#2B1959]">
        {[
          { id: "ejecutiva", label: "1. Dirección Ejecutiva" },
          { id: "cartera", label: "2. Cartera y Riesgo (30/60/90d)" },
          { id: "eventos", label: "3. Experiencias y Eventos" },
          { id: "segmentos", label: "4. Segmentos y Exportación CSV" },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as TabType)}
            className={`px-4 py-2.5 rounded-xl text-xs md:text-sm font-bold transition-all ${
              activeTab === tab.id
                ? "bg-[#FF5500] text-white shadow-lg shadow-[#FF5500]/25"
                : "text-purple-200/70 hover:text-white hover:bg-[#1E1042]"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* CONTENIDO DE PESTAÑA 1: DIRECCIÓN EJECUTIVA */}
      {activeTab === "ejecutiva" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 p-6 rounded-2xl bg-[#120929] border border-[#2B1959]">
            <h3 className="text-base font-bold text-white">
              NPS y Tasa de Renovación (%) por Nivel de Membresía
            </h3>
            <p className="text-xs text-purple-200/60 mb-6">
              Comparativa de satisfacción y permanencia por categoría
            </p>
            <div className="flex gap-4 text- text-white/70 mb-3">
  <span className="flex items-center gap-2">
    <span className="w-3 h-3 rounded-sm bg-[#5B2BE0]"></span> NPS
  </span>
  <span className="flex items-center gap-2">
    <span className="w-3 h-3 rounded-sm bg-[#FF5500]"></span> Tasa de Renovación (%)
  </span>
</div>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={dataNPS}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#2B1959" />
                  <XAxis dataKey="nivel" stroke="#A78BFA" fontSize={12} />
                  <YAxis stroke="#A78BFA" fontSize={12} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#1A0D3B",
                      borderColor: "#4A00E0",
                      borderRadius: "12px",
                      color: "#fff",
                    }}
                  />
                  <Bar
                    dataKey="renovacion"
                    name="% Renovación"
                    fill="#4A00E0"
                    radius={[6, 6, 0, 0]}
                  />
                  <Bar
                    dataKey="nps"
                    name="Puntaje NPS"
                    fill="#FF5500"
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-[#120929] border border-[#2B1959] flex flex-col justify-between">
            <div>
              <h3 className="text-base font-bold text-white">
                Asistencia por Línea 2027
              </h3>
              <p className="text-xs text-purple-200/60 mb-4">
                Distribución de participación acumulada
              </p>
              <div className="h-52 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={lineasExperienciaData}
                      dataKey="asistentes"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={78}
                      paddingAngle={4}
                    >
                      {lineasExperienciaData.map((entry, idx) => (
                        <Cell key={idx} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#1A0D3B",
                        borderColor: "#4A00E0",
                        borderRadius: "12px",
                        color: "#fff",
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="space-y-2 mt-2">
              {lineasExperienciaData.map((item) => (
                <div
                  key={item.name}
                  className="flex items-center justify-between text-xs"
                >
                  <span className="flex items-center gap-2 text-purple-100">
                    <span
                      className="w-2.5 h-2.5 rounded-full"
                      style={{ backgroundColor: item.color }}
                    />
                    {item.name}
                  </span>
                  <span className="font-bold text-white">
                    {item.asistentes}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* CONTENIDO DE PESTAÑA 2: CARTERA Y RIESGO */}
      {activeTab === "cartera" && (
        <div className="p-6 rounded-2xl bg-[#120929] border border-[#2B1959] space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-white">
                Semáforo Preventivo de Renovación
              </h3>
              <p className="text-xs text-purple-200/60">
                Priorización por días al vencimiento, asistencia y último NPS
              </p>
            </div>
            <Link
              href="/recomendaciones"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#3B00B9] hover:bg-[#4A00E0] text-xs font-bold text-white transition-colors"
            >
              <Sparkles className="w-4 h-4 text-[#FF5500]" />
              <span>Ver Acciones en Neo4j</span>
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#2B1959] text-[11px] uppercase tracking-wider text-purple-300/70">
                  <th className="py-3 px-4">Empresa</th>
                  <th className="py-3 px-4">Ejecutiva</th>
                  <th className="py-3 px-4">Vencimiento</th>
                  <th className="py-3 px-4">Eventos</th>
                  <th className="py-3 px-4">NPS</th>
                  <th className="py-3 px-4">Riesgo</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#2B1959]/60 text-sm">
                {afiliadosFiltrados.map((af) => (
                  <tr
                    key={af.nit}
                    className="hover:bg-[#1A0D3B]/60 transition-colors"
                  >
                    <td className="py-3.5 px-4">
                      <p className="font-bold text-white">{af.empresa}</p>
                      <p className="text-xs text-purple-300/60">
                        {af.ciudad} · {af.nivel}
                      </p>
                    </td>
                    <td className="py-3.5 px-4 text-purple-100">
                      {af.ejecutiva}
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-white">
                        <Clock className="w-3.5 h-3.5 text-[#00D4FF]" />
                        {af.diasVencimiento} días
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-purple-100">
                      {af.participaciones} asist.
                    </td>
                    <td className="py-3.5 px-4 font-bold text-[#00D4FF]">
                      {af.nps}/10
                    </td>
                    <td className="py-3.5 px-4">{getRiskBadge(af.riesgo)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* CONTENIDO DE PESTAÑA 3: EXPERIENCIAS Y EVENTOS */}
      {activeTab === "eventos" && (
        <div className="p-6 rounded-2xl bg-[#120929] border border-[#2B1959] space-y-5">
          <div>
            <h3 className="text-base font-bold text-white">
              Desempeño de Experiencias y Prospección
            </h3>
            <p className="text-xs text-purple-200/60">
              Relación entre afiliados activos e invitados externos (leads para
              afiliación)
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {eventosRecientes.map((ev) => (
              <div
                key={ev.nombre}
                className="p-5 rounded-xl bg-[#1A0D3B] border border-[#341E6B] space-y-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-[#FF5500]/20 text-[#FF5500]">
                    {ev.linea}
                  </span>
                  <span className="text-xs font-extrabold text-emerald-400">
                    NPS +{ev.nps}
                  </span>
                </div>

                <h4 className="font-bold text-white text-base">{ev.nombre}</h4>

                <div className="pt-3 border-t border-[#2B1959] flex items-center justify-between text-xs">
                  <div>
                    <p className="text-purple-300/60">Afiliados</p>
                    <p className="text-base font-extrabold text-white">
                      {ev.afiliados}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-purple-300/60">No Afiliados (Leads)</p>
                    <p className="text-base font-extrabold text-[#00D4FF]">
                      {ev.noAfiliados}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* CONTENIDO DE PESTAÑA 4: SEGMENTOS Y EXPORTACIÓN CSV */}
      {activeTab === "segmentos" && (
        <div className="p-6 rounded-2xl bg-[#120929] border border-[#2B1959] space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-base font-bold text-white">
                Audiencia Filtrada para Comunicaciones ({afiliadosFiltrados.length}{" "}
                organizaciones)
              </h3>
              <p className="text-xs text-purple-200/60">
                Usa los filtros superiores para armar campañas y descarga la
                lista limpia en CSV
              </p>
            </div>

            <button
              onClick={handleExportCSV}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#FF5500] hover:bg-[#e04b00] text-white font-bold text-xs shadow-lg shadow-[#FF5500]/25 transition-all cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Exportar Segmento CSV</span>
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#2B1959] text-[11px] uppercase tracking-wider text-purple-300/70">
                  <th className="py-3 px-4">NIT</th>
                  <th className="py-3 px-4">Organización</th>
                  <th className="py-3 px-4">Contacto Principal</th>
                  <th className="py-3 px-4">Correo Validado</th>
                  <th className="py-3 px-4">Estado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#2B1959]/60 text-sm">
                {afiliadosFiltrados.map((af) => (
                  <tr key={af.nit} className="hover:bg-[#1A0D3B]/60">
                    <td className="py-3 px-4 font-mono text-xs text-purple-300">
                      {af.nit}
                    </td>
                    <td className="py-3 px-4 font-semibold text-white">
                      {af.empresa}
                    </td>
                    <td className="py-3 px-4 text-purple-100">{af.contacto}</td>
                    <td className="py-3 px-4 text-[#00D4FF] text-xs">
                      {af.correo}
                    </td>
                    <td className="py-3 px-4">
                      <span className="inline-flex items-center gap-1 text-xs text-emerald-400">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Listo envío
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}