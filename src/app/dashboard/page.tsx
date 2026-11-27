"use client";

import { useEffect, useMemo, useState } from "react";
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
  FileSpreadsheet,
  Filter,
  Sparkles,
  Clock,
  ArrowUpRight,
  Star,
  Briefcase,
} from "lucide-react";
import Link from "next/link";
import {
  getAsistenciaPorLinea,
  getCarteraRiesgo,
  getExperienciasEventos,
  getExportCsvUrl,
  getExportExcelUrl,
  getKpis,
  getNpsPorNivel,
  getSegmentos,
} from "@/lib/api";
import type {
  AspectosPostEvento,
  AsistenciaPorLineaItem,
  CargoAsistenciaItem,
  CarteraDetalleItem,
  EjecutivaCarteraItem,
  ExperienciaEventoItem,
  KpisResponse,
  NpsPorNivelItem,
  SatisfaccionModalidadItem,
  SegmentoItem,
} from "@/lib/types";

const PIE_COLORS = [
  "#FF5500",
  "#4A00E0",
  "#00D4FF",
  "#10B981",
  "#F59E0B",
  "#EC4899",
];

type TabType = "ejecutiva" | "cartera" | "eventos" | "segmentos";

export default function DashboardPage() {
  const [activeTab, setActiveTab] = useState<TabType>("ejecutiva");
  const [ciudadFilter, setCiudadFilter] = useState("Todas");
  const [nivelFilter, setNivelFilter] = useState("Todos");
  const [riesgoFilter, setRiesgoFilter] = useState("Todos");
  const [ejecutivaFilter, setEjecutivaFilter] = useState("Todas");

  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [kpisData, setKpisData] = useState<KpisResponse>({
    afiliados_activos: 0,
    total: 0,
    tasa_renovacion: 0,
    meta_renovacion: 90.0,
    nps_global: 0,
    respuestas_nps: 0,
    satisfaccion_post_evento: 0,
    satisfaccion_promedio: 0,
    respuestas_satisfaccion: 0,
    cartera_riesgo_alto: 0,
    vencen_30_dias: 0,
    tasa_uso_servicios: 0,
    empresas_no_afiliadas: 0,
  });

  const [nivelData, setNivelData] = useState<NpsPorNivelItem[]>([]);
  const [lineaData, setLineaData] = useState<AsistenciaPorLineaItem[]>([]);
  const [carteraEjecutivas, setCarteraEjecutivas] = useState<EjecutivaCarteraItem[]>([]);
  const [carteraDetalle, setCarteraDetalle] = useState<CarteraDetalleItem[]>([]);
  const [eventosData, setEventosData] = useState<ExperienciaEventoItem[]>([]);
  const [cargosData, setCargosData] = useState<CargoAsistenciaItem[]>([]);
  const [satisfaccionModalidad, setSatisfaccionModalidad] = useState<SatisfaccionModalidadItem[]>([]);
  const [aspectosPostEvento, setAspectosPostEvento] = useState<AspectosPostEvento | null>(null);
  const [segmentosData, setSegmentosData] = useState<SegmentoItem[]>([]);

  const filtros = useMemo(
    () => ({
      ciudad: ciudadFilter,
      nivel: nivelFilter,
      riesgo: riesgoFilter,
      ejecutiva: ejecutivaFilter,
    }),
    [ciudadFilter, nivelFilter, riesgoFilter, ejecutivaFilter]
  );

  useEffect(() => {
    let cancelado = false;

    async function cargarTodo() {
      setLoading(true);
      setErrorMsg(null);
      try {
        const [kpisRes, nivelRes, lineaRes, carteraRes, expRes, segRes] =
          await Promise.all([
            getKpis(filtros),
            getNpsPorNivel(filtros),
            getAsistenciaPorLinea(filtros),
            getCarteraRiesgo(filtros),
            getExperienciasEventos(filtros),
            getSegmentos(filtros),
          ]);

        if (cancelado) return;
        setKpisData(kpisRes);
        setNivelData(nivelRes);
        setLineaData(lineaRes);
        setCarteraEjecutivas(carteraRes.por_ejecutiva ?? []);
        setCarteraDetalle(carteraRes.detalle ?? []);
        setEventosData(expRes.data ?? []);
        setCargosData(expRes.por_cargo ?? []);
        setSatisfaccionModalidad(expRes.satisfaccion_modalidad ?? []);
        setAspectosPostEvento(expRes.aspectos_post_evento ?? null);
        setSegmentosData(segRes);
      } catch (err) {
        if (cancelado) return;
        setErrorMsg(
          err instanceof Error ? err.message : "Error cargando datos del dashboard"
        );
      } finally {
        if (!cancelado) setLoading(false);
      }
    }

    cargarTodo();
    return () => {
      cancelado = true;
    };
  }, [filtros]);

  const lineasChartData = useMemo(
    () =>
      lineaData.map((item, idx) => ({
        name: item.linea,
        asistentes: item.asistentes,
        empresas: item.empresas_unicas,
        color: PIE_COLORS[idx % PIE_COLORS.length],
      })),
    [lineaData]
  );

  const handleExportCSV = (segmento = "todos") => {
    window.open(
      getExportCsvUrl(filtros, segmento),
      "_blank",
      "noopener,noreferrer"
    );
  };

  const handleExportExcel = () => {
    window.open(getExportExcelUrl(filtros), "_blank", "noopener,noreferrer");
  };

  const getRiskBadge = (semaforo: string, tramo: string) => {
    if (semaforo.startsWith("Crítico") || tramo === "Vencido" || tramo === "0-30 días") {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-rose-500/15 text-rose-400 border border-rose-500/30">
          <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
          {semaforo || `Alto (${tramo})`}
        </span>
      );
    }
    if (semaforo.startsWith("Medio") || tramo === "31-60 días") {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-amber-500/15 text-amber-300 border border-amber-500/30">
          <span className="w-2 h-2 rounded-full bg-amber-400" />
          {semaforo || `Medio (${tramo})`}
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
        <span className="w-2 h-2 rounded-full bg-emerald-400" />
        {tramo}
      </span>
    );
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-12">
      {/* Cabecera y Filtros Globales */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 p-6 rounded-2xl bg-[#120929] border border-[#2B1959]">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#00D4FF]">
            Analítica y Retención · ACTHO ({kpisData.total} empresas únicas)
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
            <option value="Bogotá">Bogotá</option>
            <option value="Medellín">Medellín</option>
            <option value="Cali">Cali</option>
            <option value="Barranquilla">Barranquilla</option>
          </select>

          <select
            value={nivelFilter}
            onChange={(e) => setNivelFilter(e.target.value)}
            className="px-3 py-2 rounded-xl bg-[#1A0D3B] border border-[#341E6B] text-xs font-medium text-white focus:outline-none focus:border-[#FF5500]"
          >
            <option value="Todos">Nivel: Todos</option>
            <option value="Empresa">Empresa</option>
            <option value="Consultoras">Consultoras</option>
            <option value="Persona Natural">Persona Natural</option>
            <option value="Universidades">Universidades</option>
            <option value="Estándar">Estándar</option>
            <option value="Premium">Premium</option>
          </select>

          <select
            value={ejecutivaFilter}
            onChange={(e) => setEjecutivaFilter(e.target.value)}
            className="px-3 py-2 rounded-xl bg-[#1A0D3B] border border-[#341E6B] text-xs font-medium text-white focus:outline-none focus:border-[#FF5500]"
          >
            <option value="Todas">KAM: Todas</option>
            <option value="KAM A">KAM A</option>
            <option value="KAM B">KAM B</option>
            <option value="KAM C">KAM C</option>
            <option value="KAM D">KAM D</option>
            <option value="KAM E">KAM E</option>
            <option value="KAM F">KAM F</option>
          </select>

          <select
            value={riesgoFilter}
            onChange={(e) => setRiesgoFilter(e.target.value)}
            className="px-3 py-2 rounded-xl bg-[#1A0D3B] border border-[#341E6B] text-xs font-medium text-white focus:outline-none focus:border-[#FF5500]"
          >
            <option value="Todos">Riesgo: Todos</option>
            <option value="Alto">Riesgo Alto (Vencido / 0-30d)</option>
            <option value="30d">0-30 días</option>
            <option value="60d">31-60 días</option>
            <option value="90d">61-90 días</option>
            <option value="Vencido">Vencido</option>
          </select>
        </div>
      </div>

      {errorMsg && (
        <div className="p-4 rounded-xl bg-rose-500/15 border border-rose-500/40 text-rose-200 text-xs font-medium">
          Error conectando con FastAPI: {errorMsg}
        </div>
      )}

      {/* KPIs Principales */}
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
          <p className="text-3xl font-extrabold text-white mt-3">
            {loading ? "..." : kpisData.afiliados_activos}
          </p>
          <p className="text-xs text-emerald-400 mt-1 flex items-center gap-1">
            <ArrowUpRight className="w-3.5 h-3.5" /> Uso de servicios:{" "}
            {kpisData.tasa_uso_servicios}%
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
          <p className="text-3xl font-extrabold text-white mt-3">
            {loading ? "..." : `${kpisData.tasa_renovacion}%`}
          </p>
          <p className="text-xs text-purple-300/60 mt-1">
            Meta anual: {kpisData.meta_renovacion}% · {kpisData.empresas_no_afiliadas} leads
          </p>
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
          <p className="text-3xl font-extrabold text-white mt-3">
            {loading
              ? "..."
              : `${kpisData.nps_global > 0 ? "+" : ""}${kpisData.nps_global}`}
          </p>
          <p className="text-xs text-[#00D4FF] mt-1">
            {kpisData.respuestas_nps} encuestas NPS · Sat:{" "}
            {kpisData.satisfaccion_promedio}/5.0 ({kpisData.respuestas_satisfaccion})
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-gradient-to-br from-[#2B0924] to-[#120929] border border-rose-500/40">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-rose-200">
              Cartera en Riesgo
            </span>
            <div className="p-2 rounded-lg bg-rose-500/20 text-rose-400">
              <AlertTriangle className="w-4 h-4" />
            </div>
          </div>
          <p className="text-3xl font-extrabold text-white mt-3">
            {loading ? "..." : kpisData.cartera_riesgo_alto}
          </p>
          <p className="text-xs text-rose-300/80 mt-1">
            Vencidos o 0-30d: {kpisData.vencen_30_dias}
          </p>
        </div>
      </div>

      {/* Navegación por Pestañas */}
      <div className="flex flex-wrap gap-2 p-1.5 rounded-2xl bg-[#120929] border border-[#2B1959]">
        {[
          { id: "ejecutiva", label: "1. Dirección Ejecutiva" },
          { id: "cartera", label: "2. Cartera y Riesgo (30/60/90d)" },
          { id: "eventos", label: "3. Experiencias y Eventos" },
          { id: "segmentos", label: "4. Segmentos y Exportación CSV / Excel" },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as TabType)}
            className={`px-4 py-2.5 rounded-xl text-xs md:text-sm font-bold transition-all cursor-pointer ${
              activeTab === tab.id
                ? "bg-[#FF5500] text-white shadow-lg shadow-[#FF5500]/25"
                : "text-purple-200/70 hover:text-white hover:bg-[#1E1042]"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* PESTAÑA 1: DIRECCIÓN EJECUTIVA */}
      {activeTab === "ejecutiva" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 p-6 rounded-2xl bg-[#120929] border border-[#2B1959]">
            <h3 className="text-base font-bold text-white">
              Renovación y Participación (%) por Tipo de Membresía
            </h3>
            <p className="text-xs text-purple-200/60 mb-6">
              Cruce real entre maestro de afiliados y asistencias 2026
            </p>
            <div className="flex flex-wrap gap-4 text-xs text-white/70 mb-3">
              <span className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-sm bg-[#4A00E0]" /> % Participación
              </span>
              <span className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-sm bg-[#FF5500]" /> % Renovación
              </span>
            </div>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={nivelData.slice(0, 8)}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#2B1959" />
                  <XAxis dataKey="tipo_membresia" stroke="#A78BFA" fontSize={11} />
                  <YAxis stroke="#A78BFA" fontSize={12} domain={[0, 100]} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#1A0D3B",
                      borderColor: "#4A00E0",
                      borderRadius: "12px",
                      color: "#fff",
                    }}
                  />
                  <Bar
                    dataKey="tasa_participacion"
                    name="% Participación"
                    fill="#4A00E0"
                    radius={[6, 6, 0, 0]}
                  />
                  <Bar
                    dataKey="tasa_renovacion"
                    name="% Renovación"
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
                Distribución acumulada homologada ({lineasChartData.reduce((acc, i) => acc + i.asistentes, 0)} asistencias)
              </p>
              <div className="h-52 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={lineasChartData}
                      dataKey="asistentes"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={78}
                      paddingAngle={4}
                    >
                      {lineasChartData.map((entry, idx) => (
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
              {lineasChartData.map((item) => (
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
                    {item.asistentes} ({item.empresas} emp.)
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* PESTAÑA 2: CARTERA Y RIESGO */}
      {activeTab === "cartera" && (
        <div className="space-y-6">
          {/* Resumen por Ejecutiva (KAM) */}
          {carteraEjecutivas.length > 0 && (
            <div className="p-6 rounded-2xl bg-[#120929] border border-[#2B1959] space-y-4">
              <div className="flex items-center gap-2">
                <Briefcase className="w-4 h-4 text-[#FF5500]" />
                <h3 className="text-base font-bold text-white">
                  Gestión por Ejecutiva de Cuenta (KAM)
                </h3>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {carteraEjecutivas.map((kam) => (
                  <div
                    key={kam.ejecutiva_cuenta}
                    className="p-4 rounded-xl bg-[#1A0D3B] border border-[#341E6B] space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-extrabold text-white">
                        {kam.ejecutiva_cuenta}
                      </span>
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300">
                        {kam.vencen_30d} ≤30d
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-xs text-purple-200/70">
                      <span>Activos: {kam.activos}/{kam.total_cartera}</span>
                      <span>Sin uso: {kam.sin_asistencia}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Tabla Semáforo Preventivo */}
          <div className="p-6 rounded-2xl bg-[#120929] border border-[#2B1959] space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-bold text-white">
                  Semáforo Preventivo de Renovación
                </h3>
                <p className="text-xs text-purple-200/60">
                  Priorización por días al vencimiento y asistencia real a experiencias
                </p>
              </div>
              <Link
                href="/recomendaciones"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#3B00B9] hover:bg-[#4A00E0] text-xs font-bold text-white transition-colors"
              >
                <Sparkles className="w-4 h-4 text-[#FF5500]" />
                <span>Ver Acciones</span>
              </Link>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#2B1959] text-[11px] uppercase tracking-wider text-purple-300/70">
                    <th className="py-3 px-4">ID Registro / Empresa</th>
                    <th className="py-3 px-4">Ejecutiva</th>
                    <th className="py-3 px-4">Vencimiento</th>
                    <th className="py-3 px-4">Asistencias</th>
                    <th className="py-3 px-4">Estado</th>
                    <th className="py-3 px-4">Semáforo</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#2B1959]/60 text-sm">
                  {carteraDetalle.map((af) => (
                    <tr
                      key={af.id_registro}
                      className="hover:bg-[#1A0D3B]/60 transition-colors"
                    >
                      <td className="py-3.5 px-4">
                        <p className="font-bold text-white">{af.id_empresa}</p>
                        <p className="text-xs text-purple-300/60">
                          {af.id_registro} · {af.tipo_membresia ?? "Sin definir"}
                        </p>
                      </td>
                      <td className="py-3.5 px-4 text-purple-100">
                        {af.ejecutiva_cuenta}
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-white">
                          <Clock className="w-3.5 h-3.5 text-[#00D4FF]" />
                          {af.dias_para_vencimiento !== null
                            ? `${af.dias_para_vencimiento} días`
                            : "Sin fecha"}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-purple-100">
                        {af.total_asistencias} ({af.personas_distintas} pers.)
                      </td>
                      <td className="py-3.5 px-4 font-bold text-[#00D4FF]">
                        {af.estado_membresia ?? "Sin definir"}
                      </td>
                      <td className="py-3.5 px-4">
                        {getRiskBadge(af.semaforo_riesgo, af.tramo_vencimiento)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* PESTAÑA 3: EXPERIENCIAS Y EVENTOS */}
      {activeTab === "eventos" && (
        <div className="space-y-6">
          {/* Tarjetas de Satisfacción por Modalidad y Aspectos */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="p-6 rounded-2xl bg-[#120929] border border-[#2B1959] space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold text-white">
                    Evaluación por Modalidad (Escala 1 a 5)
                  </h3>
                  <p className="text-xs text-purple-200/60">
                    725 respuestas de encuestas presenciales y virtuales 2026
                  </p>
                </div>
                <Star className="w-5 h-5 text-[#FF5500]" />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {satisfaccionModalidad.map((m) => (
                  <div
                    key={m.modalidad}
                    className="p-4 rounded-xl bg-[#1A0D3B] border border-[#341E6B] space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold text-white">
                        {m.modalidad}
                      </span>
                      <span className="text-sm font-extrabold text-emerald-400">
                        {m.promedio_general ?? "-"} / 5.0
                      </span>
                    </div>
                    <p className="text-[11px] text-purple-300/70">
                      {m.total_respuestas} respuestas evaluadas
                    </p>
                    <div className="pt-2 border-t border-[#2B1959] space-y-1 text-xs text-purple-100">
                      <div className="flex justify-between">
                        <span>Conferencistas:</span>
                        <span className="font-bold">{m.conferencistas ?? "-"}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Relevancia temas:</span>
                        <span className="font-bold">{m.relevancia_temas ?? "-"}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Logística / Plataforma:</span>
                        <span className="font-bold">{m.logistica_plataforma ?? "-"}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Convocatoria:</span>
                        <span className="font-bold">{m.convocatoria ?? "-"}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="p-6 rounded-2xl bg-[#120929] border border-[#2B1959] space-y-4">
              <div>
                <h3 className="text-base font-bold text-white">
                  Desglose Post-Evento y Perfil de Asistentes
                </h3>
                <p className="text-xs text-purple-200/60">
                  Calificación por atributo y distribución por nivel de cargo
                </p>
              </div>

              {aspectosPostEvento && (
                <div className="grid grid-cols-3 gap-2.5">
                  {[
                    { label: "Expositor", val: aspectosPostEvento.expositor },
                    { label: "Contenido", val: aspectosPostEvento.contenido },
                    { label: "Recepción", val: aspectosPostEvento.recepcion },
                    { label: "Espacio", val: aspectosPostEvento.espacio },
                    { label: "Tiempo", val: aspectosPostEvento.tiempo },
                    { label: "General", val: aspectosPostEvento.general },
                  ].map((asp) => (
                    <div
                      key={asp.label}
                      className="p-3 rounded-xl bg-[#1A0D3B] border border-[#341E6B] text-center"
                    >
                      <p className="text-[11px] text-purple-300/70">{asp.label}</p>
                      <p className="text-base font-extrabold text-white mt-0.5">
                        {asp.val ?? "-"}
                      </p>
                    </div>
                  ))}
                </div>
              )}

              <div className="space-y-1.5 pt-2">
                <p className="text-xs font-semibold text-purple-200/80">
                  Top Niveles de Cargo Asistentes
                </p>
                {cargosData.slice(0, 4).map((c) => (
                  <div
                    key={c.nivel_cargo}
                    className="flex items-center justify-between text-xs text-purple-100"
                  >
                    <span className="truncate pr-2">{c.nivel_cargo}</span>
                    <span className="font-bold text-[#00D4FF]">{c.total}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Catálogo real de eventos y leads */}
          <div className="p-6 rounded-2xl bg-[#120929] border border-[#2B1959] space-y-5">
            <div>
              <h3 className="text-base font-bold text-white">
                Desempeño de Experiencias y Prospección ({eventosData.length} eventos)
              </h3>
              <p className="text-xs text-purple-200/60">
                Relación real entre afiliados activos e invitados externos (leads para afiliación)
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {eventosData.slice(0, 12).map((ev, idx) => (
                <div
                  key={`${ev.nombre_evento}-${idx}`}
                  className="p-5 rounded-xl bg-[#1A0D3B] border border-[#341E6B] flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-[#FF5500]/20 text-[#FF5500]">
                        {ev.linea}
                      </span>
                      <span className="text-[11px] font-semibold text-purple-300/80">
                        {ev.modalidad}
                      </span>
                    </div>
                    <h4 className="font-bold text-white text-sm line-clamp-2">
                      {ev.nombre_evento}
                    </h4>
                    <p className="text-[11px] text-purple-300/60">
                      {ev.fecha_evento ?? "2026"} · {ev.empresas_unicas} empresas
                    </p>
                  </div>

                  <div className="pt-3 border-t border-[#2B1959] flex items-center justify-between text-xs">
                    <div>
                      <p className="text-purple-300/60">Afiliados</p>
                      <p className="text-base font-extrabold text-white">
                        {ev.asistentes_afiliados}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-purple-300/60">No Afiliados (Leads)</p>
                      <p className="text-base font-extrabold text-[#00D4FF]">
                        {ev.asistentes_no_afiliados}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* PESTAÑA 4: SEGMENTOS Y EXPORTACIÓN CSV / EXCEL */}
      {activeTab === "segmentos" && (
        <div className="p-6 rounded-2xl bg-[#120929] border border-[#2B1959] space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-base font-bold text-white">
                Segmentos Accionables de Comunicaciones y Mercadeo ({segmentosData.length})
              </h3>
              <p className="text-xs text-purple-200/60">
                Descarga la audiencia filtrada en CSV o el libro consolidado en Excel (.xlsx)
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                onClick={handleExportExcel}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-lg shadow-emerald-600/25 transition-all cursor-pointer"
              >
                <FileSpreadsheet className="w-4 h-4" />
                <span>Descargar Excel (.xlsx)</span>
              </button>

              <button
                onClick={() => handleExportCSV("todos")}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#FF5500] hover:bg-[#e04b00] text-white font-bold text-xs shadow-lg shadow-[#FF5500]/25 transition-all cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>Exportar Base Completa CSV</span>
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#2B1959] text-[11px] uppercase tracking-wider text-purple-300/70">
                  <th className="py-3 px-4">Segmento</th>
                  <th className="py-3 px-4">Acción Recomendada</th>
                  <th className="py-3 px-4">Total Registros</th>
                  <th className="py-3 px-4 text-right">Descarga</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#2B1959]/60 text-sm">
                {segmentosData.map((seg) => (
                  <tr key={seg.codigo} className="hover:bg-[#1A0D3B]/60">
                    <td className="py-3.5 px-4 font-semibold text-white">
                      {seg.nombre}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-purple-200/80">
                      {seg.accion}
                    </td>
                    <td className="py-3.5 px-4 font-bold text-[#00D4FF]">
                      {seg.total}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        onClick={() => handleExportCSV(seg.codigo)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#3B00B9] hover:bg-[#4A00E0] text-xs font-bold text-white transition-colors cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>CSV</span>
                      </button>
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