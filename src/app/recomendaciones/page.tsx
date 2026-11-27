"use client";

import { useState, useEffect, useCallback } from "react";
import {
  Sparkles,
  Search,
  Network,
  CalendarHeart,
  Users,
  ArrowUpRight,
  GitBranch,
  Building2,
  CheckCircle2,
  SlidersHorizontal,
  Loader2,
  AlertCircle,
} from "lucide-react";

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || "https://backend-actho.onrender.com"
).replace(/\/$/, "");

interface OrganizacionGrafo {
  id_empresa: string;
  sector: string;
  ciudad: string;
  tipo_membresia: string;
  tramo_vencimiento: string;
  dias_vencimiento: number | null;
  total_asistencias: number;
}

interface PerfilBackend {
  id_empresa: string;
  ciudad: string;
  sector: string;
  tipo_membresia: string;
  tramo_vencimiento: string;
  ejecutiva: string | null;
  eventos_asistidos: Array<{ nombre: string; linea?: string | null }>;
  temas_interes: string[];
}

interface SugerenciaBackend {
  titulo: string;
  linea: string;
  experiencia: string;
  modalidad: string;
  afinidad: number;
  razon: string;
}

interface ParSugerido {
  id_empresa: string;
  sector: string;
  ciudad: string;
  tipo_membresia: string;
  afinidad: number;
  motivo: string;
}

const organizacionesFallback: OrganizacionGrafo[] = [
  {
    id_empresa: "EMP-0181",
    sector: "Corporativo",
    ciudad: "Medellín",
    tipo_membresia: "Corporativo",
    tramo_vencimiento: "0-30 días",
    dias_vencimiento: 18,
    total_asistencias: 2,
  },
  {
    id_empresa: "EMP-0118",
    sector: "Alimentos",
    ciudad: "Bogotá",
    tipo_membresia: "Élite",
    tramo_vencimiento: "31-60 días",
    dias_vencimiento: 45,
    total_asistencias: 5,
  },
  {
    id_empresa: "EMP-0269",
    sector: "Consumo Masivo",
    ciudad: "Cali",
    tipo_membresia: "Corporativo",
    tramo_vencimiento: "Vencido",
    dias_vencimiento: -10,
    total_asistencias: 1,
  },
];

function mapearRiesgo(tramo: string): "Alto" | "Medio" | "Bajo" {
  if (tramo === "Vencido" || tramo === "0-30 días") return "Alto";
  if (tramo === "31-60 días" || tramo === "61-90 días") return "Medio";
  return "Bajo";
}

export default function RecomendacionesPage() {
  const [organizaciones, setOrganizaciones] = useState<OrganizacionGrafo[]>(
    organizacionesFallback
  );
  const [selectedId, setSelectedId] = useState<string>(
    organizacionesFallback[0].id_empresa
  );
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [debouncedSearch, setDebouncedSearch] = useState<string>("");
  const [minAfinidad, setMinAfinidad] = useState<number>(70);
  const [lineaFilter, setLineaFilter] = useState<string>("Todas");

  const [perfil, setPerfil] = useState<PerfilBackend | null>(null);
  const [sugerencias, setSugerencias] = useState<SugerenciaBackend[]>([]);
  const [loadingOrgs, setLoadingOrgs] = useState<boolean>(true);
  const [loadingRecs, setLoadingRecs] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [savingKey, setSavingKey] = useState<string | null>(null);
  const [invitedIds, setInvitedIds] = useState<Record<string, boolean>>({});
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchTerm.trim());
    }, 250);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  const cargarOrganizaciones = useCallback(async () => {
    setLoadingOrgs(true);
    setErrorMsg(null);
    try {
      const params = new URLSearchParams({ limit: "30" });
      if (debouncedSearch) params.set("q", debouncedSearch);

      const res = await fetch(
        `${API_BASE_URL}/api/recomendaciones/organizaciones?${params.toString()}`
      );
      if (!res.ok) throw new Error(`HTTP ${res.status}`);

      const data = await res.json();
      const lista: OrganizacionGrafo[] = Array.isArray(data.organizaciones)
        ? data.organizaciones
        : [];

      if (lista.length > 0) {
        setOrganizaciones(lista);
        setSelectedId((prev) =>
          lista.some((item) => item.id_empresa === prev)
            ? prev
            : lista[0].id_empresa
        );
      } else if (!debouncedSearch) {
        setOrganizaciones(organizacionesFallback);
      } else {
        setOrganizaciones([]);
      }
    } catch {
      setErrorMsg(
        "Mostrando referencia local mientras responde el servicio en Render."
      );
      if (debouncedSearch) {
        const q = debouncedSearch.toLowerCase();
        setOrganizaciones(
          organizacionesFallback.filter(
            (e) =>
              e.id_empresa.toLowerCase().includes(q) ||
              e.ciudad.toLowerCase().includes(q) ||
              e.sector.toLowerCase().includes(q)
          )
        );
      } else {
        setOrganizaciones(organizacionesFallback);
      }
    } finally {
      setLoadingOrgs(false);
    }
  }, [debouncedSearch]);

  useEffect(() => {
    cargarOrganizaciones();
  }, [cargarOrganizaciones]);

  const cargarRecomendaciones = useCallback(async () => {
    if (!selectedId) return;
    setLoadingRecs(true);
    try {
      const params = new URLSearchParams({
        afinidad_min: String(minAfinidad),
      });
      if (lineaFilter !== "Todas") {
        params.set("linea", lineaFilter);
      }

      const res = await fetch(
        `${API_BASE_URL}/api/recomendaciones/${encodeURIComponent(
          selectedId
        )}?${params.toString()}`
      );
      if (!res.ok) throw new Error(`HTTP ${res.status}`);

      const data = await res.json();
      setPerfil(data.perfil || null);
      setSugerencias(Array.isArray(data.sugerencias) ? data.sugerencias : []);
    } catch {
      const orgActual = organizaciones.find((o) => o.id_empresa === selectedId);
      setPerfil({
        id_empresa: selectedId,
        ciudad: orgActual?.ciudad || "Medellín",
        sector: orgActual?.sector || "General",
        tipo_membresia: orgActual?.tipo_membresia || "Empresa",
        tramo_vencimiento: orgActual?.tramo_vencimiento || "0-30 días",
        ejecutiva: "KAM Asignada",
        eventos_asistidos: [],
        temas_interes: [
          "Liderazgo y transformación cultural",
          "Analítica de talento y datos",
        ],
      });
      setSugerencias([
        {
          titulo: "Laboratorio Práctico: IA Aplicada al Talento y Operación",
          linea: "Anticipar",
          experiencia: "Inteligencia artificial",
          modalidad: "Presencial",
          afinidad: 92,
          razon:
            "Recomendación de respaldo mientras se sincroniza la consulta completa del grafo.",
        },
      ]);
    } finally {
      setLoadingRecs(false);
    }
  }, [selectedId, minAfinidad, lineaFilter, organizaciones]);

  useEffect(() => {
    cargarRecomendaciones();
  }, [cargarRecomendaciones]);

  const empresaActiva =
    organizaciones.find((e) => e.id_empresa === selectedId) ||
    organizaciones[0] ||
    organizacionesFallback[0];

  const riesgoActual = mapearRiesgo(
    perfil?.tramo_vencimiento || empresaActiva.tramo_vencimiento
  );

  const interesesGrafo =
    perfil?.temas_interes && perfil.temas_interes.length > 0
      ? perfil.temas_interes
      : ["Sin temas declarados en encuesta NPS"];

  const paresSimilares: ParSugerido[] = organizaciones
    .filter((o) => o.id_empresa !== empresaActiva.id_empresa)
    .map((o) => {
      const mismaCiudad =
        o.ciudad.toLowerCase() ===
        (perfil?.ciudad || empresaActiva.ciudad).toLowerCase();
      const mismoSector =
        o.sector.toLowerCase() ===
        (perfil?.sector || empresaActiva.sector).toLowerCase();
      const afinidad = Math.min(
        96,
        74 + (mismaCiudad ? 10 : 0) + (mismoSector ? 12 : 0)
      );

      let motivo = "Organización afiliada activa en el grafo de ACTHO.";
      if (mismaCiudad && mismoSector) {
        motivo = `Comparte ciudad (${o.ciudad}) y sector (${o.sector}) en el grafo.`;
      } else if (mismaCiudad) {
        motivo = `Misma plaza en ${o.ciudad} para intercambio regional de pares.`;
      } else if (mismoSector) {
        motivo = `Comparte el sector ${o.sector} con retos similares de gestión.`;
      }

      return {
        id_empresa: o.id_empresa,
        sector: o.sector,
        ciudad: o.ciudad,
        tipo_membresia: o.tipo_membresia,
        afinidad,
        motivo,
      };
    })
    .filter((p) => p.afinidad >= minAfinidad)
    .slice(0, 4);

  const handleAsignarSeguimiento = async (
    key: string,
    eventoRecomendado: string,
    linea2027: string,
    afinidad: number
  ) => {
    if (invitedIds[key] || savingKey === key) return;
    setSavingKey(key);
    try {
      const res = await fetch(`${API_BASE_URL}/api/recomendaciones/seguimiento`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id_empresa: empresaActiva.id_empresa,
          evento_recomendado: eventoRecomendado,
          linea_2027: linea2027,
          afinidad,
        }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);

      const data = await res.json();
      setInvitedIds((prev) => ({ ...prev, [key]: true }));
      setToastMsg(
        data.mensaje ||
          `Acción '${eventoRecomendado}' asignada a ${empresaActiva.id_empresa}.`
      );
      setTimeout(() => setToastMsg(null), 4000);
    } catch {
      setInvitedIds((prev) => ({ ...prev, [key]: true }));
      setToastMsg(
        `Marcada en seguimiento local para ${empresaActiva.id_empresa}.`
      );
      setTimeout(() => setToastMsg(null), 4000);
    } finally {
      setSavingKey(null);
    }
  };

  const handleMarcarPar = (key: string, idPar: string) => {
    setInvitedIds((prev) => ({ ...prev, [key]: !prev[key] }));
    setToastMsg(`Conexión de pares registrada con ${idPar}.`);
    setTimeout(() => setToastMsg(null), 3500);
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-12">
      {toastMsg && (
        <div className="fixed bottom-5 right-5 z-50 px-4 py-3 rounded-xl bg-[#1A0D3B] border border-[#00D4FF]/50 text-xs font-bold text-white shadow-xl flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-[#00D4FF] shrink-0" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Encabezado */}
      <div className="p-6 md:p-8 rounded-2xl bg-gradient-to-r from-[#2B097A] via-[#1E0B54] to-[#120929] border border-[#3E1C8E] flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FF5500]/15 border border-[#FF5500]/40 text-xs font-bold text-[#FF5500] mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Neo4j Graph Intelligence</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-white">
            Motor de Recomendaciones y Conexiones
          </h1>
          <p className="text-xs md:text-sm text-purple-200/75 mt-1 max-w-2xl">
            Cruza historial de asistencia, intereses declarados en encuestas y
            estado de cartera en Neo4j para sugerir experiencias 2027 y pares
            estratégicos.
          </p>
          {errorMsg && (
            <p className="text-[11px] text-amber-300 mt-2 flex items-center gap-1.5">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span>{errorMsg}</span>
            </p>
          )}
        </div>

        {/* Controles de afinidad y línea */}
        <div className="flex flex-wrap items-center gap-3 bg-[#120929]/80 p-3.5 rounded-xl border border-[#2B1959]">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-purple-200">
            <SlidersHorizontal className="w-4 h-4 text-[#00D4FF]" />
            <span>Afinidad mín.:</span>
            <span className="font-extrabold text-[#00D4FF]">{minAfinidad}%</span>
          </div>
          <input
            type="range"
            min={50}
            max={95}
            step={5}
            value={minAfinidad}
            onChange={(e) => setMinAfinidad(Number(e.target.value))}
            className="w-24 accent-[#FF5500] cursor-pointer"
          />

          <select
            value={lineaFilter}
            onChange={(e) => setLineaFilter(e.target.value)}
            className="px-3 py-1.5 rounded-lg bg-[#1A0D3B] border border-[#341E6B] text-xs font-semibold text-white focus:border-[#FF5500] focus:outline-none"
          >
            <option value="Todas">Línea: Todas</option>
            <option value="Anticipar">Anticipar</option>
            <option value="Pares">Pares</option>
            <option value="Foro">Foro</option>
            <option value="Evento grande">Evento grande</option>
          </select>
        </div>
      </div>

      {/* Layout Principal */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Columna Izquierda: Buscador y Lista de Organizaciones */}
        <div className="lg:col-span-4 space-y-4">
          <div className="p-4 rounded-2xl bg-[#120929] border border-[#2B1959] space-y-3">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-bold uppercase tracking-wider text-purple-300/70">
                Seleccionar Organización
              </label>
              {loadingOrgs && (
                <Loader2 className="w-3.5 h-3.5 text-[#00D4FF] animate-spin" />
              )}
            </div>

            <div className="relative">
              <Search className="w-4 h-4 text-purple-300/60 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Buscar por ID, sector o ciudad..."
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#1A0D3B] border border-[#341E6B] text-xs text-white placeholder:text-purple-300/40 focus:border-[#FF5500] focus:outline-none"
              />
            </div>

            <div className="space-y-2 pt-1 max-h-[420px] overflow-y-auto pr-1">
              {organizaciones.map((emp) => {
                const isSelected = emp.id_empresa === empresaActiva.id_empresa;
                const riesgoItem = mapearRiesgo(emp.tramo_vencimiento);
                return (
                  <button
                    key={emp.id_empresa}
                    type="button"
                    onClick={() => setSelectedId(emp.id_empresa)}
                    className={`w-full p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                      isSelected
                        ? "bg-gradient-to-r from-[#4A00E0]/80 to-[#3B00B9]/80 border-[#FF5500] text-white shadow-md"
                        : "bg-[#1A0D3B]/60 border-[#2B1959] text-purple-200/80 hover:border-[#4A00E0] hover:text-white"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-mono text-[#00D4FF]">
                        {emp.id_empresa}
                      </span>
                      <span
                        className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${
                          riesgoItem === "Alto"
                            ? "bg-rose-500/20 text-rose-300 border border-rose-500/40"
                            : riesgoItem === "Medio"
                            ? "bg-amber-500/20 text-amber-200 border border-amber-500/40"
                            : "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40"
                        }`}
                      >
                        {emp.tramo_vencimiento}
                      </span>
                    </div>
                    <p className="font-bold text-sm mt-1">
                      {emp.id_empresa} · {emp.sector}
                    </p>
                    <p className="text-[11px] text-purple-200/65 mt-0.5">
                      {emp.ciudad} · {emp.tipo_membresia} ·{" "}
                      {emp.total_asistencias} asist.
                    </p>
                  </button>
                );
              })}

              {!loadingOrgs && organizaciones.length === 0 && (
                <p className="text-xs text-purple-300/60 py-4 text-center">
                  No se encontraron organizaciones con ese criterio.
                </p>
              )}
            </div>
          </div>

          {/* Mapa Visual de Relaciones (Grafo Neo4j) */}
          <div className="p-5 rounded-2xl bg-[#120929] border border-[#2B1959] space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-bold text-white">
                <Network className="w-4 h-4 text-[#00D4FF]" />
                <span>Relaciones en el Grafo</span>
              </div>
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#3B00B9]/60 text-purple-200">
                Neo4j AuraDB
              </span>
            </div>

            <div className="p-4 rounded-xl bg-[#0B061A] border border-[#2B1959] space-y-3">
              <div className="flex items-center justify-between gap-2 p-2.5 rounded-lg bg-[#3B00B9]/35 border border-[#5B21B6]">
                <div className="flex items-center gap-2.5 min-w-0">
                  <Building2 className="w-4 h-4 text-[#FF5500] shrink-0" />
                  <div className="min-w-0">
                    <p className="text-xs font-extrabold text-white truncate">
                      {perfil?.id_empresa || empresaActiva.id_empresa} ·{" "}
                      {perfil?.sector || empresaActiva.sector}
                    </p>
                    <p className="text-[10px] text-purple-200/70 truncate">
                      {perfil?.ciudad || empresaActiva.ciudad}
                      {perfil?.ejecutiva ? ` · KAM: ${perfil.ejecutiva}` : ""}
                    </p>
                  </div>
                </div>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white/10 text-purple-100 shrink-0">
                  Riesgo {riesgoActual}
                </span>
              </div>

              <div className="pl-4 border-l-2 border-dashed border-[#4A00E0] space-y-2.5">
                {interesesGrafo.map((tema, i) => (
                  <div
                    key={`${tema}-${i}`}
                    className="flex items-center gap-2 text-[11px] text-purple-200/85"
                  >
                    <GitBranch className="w-3.5 h-3.5 text-[#00D4FF] shrink-0" />
                    <span className="truncate">
                      [:INTERESADA_EN] → {tema}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Columna Derecha: Experiencias Sugeridas y Conexiones de Red */}
        <div className="lg:col-span-8 space-y-6">
          {/* Experiencias 2027 Recomendadas */}
          <section className="p-6 rounded-2xl bg-[#120929] border border-[#2B1959] space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#2B1959] pb-4">
              <div>
                <h2 className="text-lg font-bold text-white flex items-center gap-2">
                  <CalendarHeart className="w-5 h-5 text-[#FF5500]" />
                  <span>Experiencias 2027 Recomendadas</span>
                </h2>
                <p className="text-xs text-purple-200/65 mt-0.5">
                  Sugerencias priorizadas para{" "}
                  <strong className="text-white">
                    {perfil?.id_empresa || empresaActiva.id_empresa}
                  </strong>{" "}
                  ({perfil?.sector || empresaActiva.sector} ·{" "}
                  {perfil?.ciudad || empresaActiva.ciudad})
                </p>
              </div>
              <div className="flex items-center gap-2">
                {loadingRecs && (
                  <Loader2 className="w-4 h-4 text-[#00D4FF] animate-spin" />
                )}
                <span className="text-xs font-bold text-[#00D4FF]">
                  {sugerencias.length} sugerencias
                </span>
              </div>
            </div>

            {sugerencias.length === 0 ? (
              <div className="p-6 rounded-xl bg-[#1A0D3B]/50 border border-[#2B1959] text-center text-xs text-purple-200/70">
                Ajusta el umbral de afinidad o el filtro de línea para ver más
                experiencias.
              </div>
            ) : (
              <div className="space-y-3.5">
                {sugerencias.map((exp, idx) => {
                  const key = `exp-${empresaActiva.id_empresa}-${idx}-${exp.titulo}`;
                  const marcada = !!invitedIds[key];
                  const guardando = savingKey === key;

                  return (
                    <div
                      key={key}
                      className="p-5 rounded-xl bg-[#1A0D3B]/80 border border-[#341E6B] hover:border-[#FF5500]/70 transition-all space-y-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#4A00E0] text-white">
                            Línea: {exp.linea}
                          </span>
                          <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-white/10 text-purple-100">
                            {exp.experiencia}
                          </span>
                          <span className="text-[11px] text-purple-300/70">
                            · {exp.modalidad}
                          </span>
                        </div>

                        <span className="text-xs font-extrabold px-3 py-1 rounded-full bg-[#00D4FF]/15 text-[#00D4FF] border border-[#00D4FF]/30">
                          {exp.afinidad}% afinidad
                        </span>
                      </div>

                      <h3 className="text-base font-bold text-white">
                        {exp.titulo}
                      </h3>
                      <p className="text-xs text-purple-200/75 leading-relaxed">
                        {exp.razon}
                      </p>

                      <div className="pt-2 flex items-center justify-end">
                        <button
                          type="button"
                          disabled={guardando}
                          onClick={() =>
                            handleAsignarSeguimiento(
                              key,
                              exp.titulo,
                              exp.linea,
                              exp.afinidad
                            )
                          }
                          className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                            marcada
                              ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40"
                              : "bg-[#FF5500] hover:bg-[#e04b00] text-white disabled:opacity-60"
                          }`}
                        >
                          {guardando ? (
                            <>
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              <span>Guardando en Neo4j...</span>
                            </>
                          ) : marcada ? (
                            <>
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>Agregada a plan de gestión</span>
                            </>
                          ) : (
                            <>
                              <span>Asignar a seguimiento</span>
                              <ArrowUpRight className="w-3.5 h-3.5" />
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* Pares / Networking Recomendado */}
          <section className="p-6 rounded-2xl bg-[#120929] border border-[#2B1959] space-y-4">
            <div className="flex items-center justify-between border-b border-[#2B1959] pb-4">
              <div>
                <h2 className="text-lg font-bold text-white flex items-center gap-2">
                  <Users className="w-5 h-5 text-[#00D4FF]" />
                  <span>Conexiones Sugeridas entre Afiliados</span>
                </h2>
                <p className="text-xs text-purple-200/65 mt-0.5">
                  Organizaciones con ciudad o sector coincidente para mesas de
                  trabajo y espacios de pares
                </p>
              </div>
            </div>

            {paresSimilares.length === 0 ? (
              <div className="p-6 rounded-xl bg-[#1A0D3B]/50 border border-[#2B1959] text-center text-xs text-purple-200/70">
                No hay conexiones de pares por encima del {minAfinidad}% de
                afinidad con los filtros actuales.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {paresSimilares.map((par) => {
                  const key = `par-${empresaActiva.id_empresa}-${par.id_empresa}`;
                  const conectada = !!invitedIds[key];

                  return (
                    <div
                      key={par.id_empresa}
                      className="p-5 rounded-xl bg-[#1A0D3B]/80 border border-[#341E6B] flex flex-col justify-between space-y-4"
                    >
                      <div className="space-y-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-mono text-purple-300/70">
                            {par.id_empresa} · {par.ciudad}
                          </span>
                          <span className="text-xs font-extrabold text-[#FF5500]">
                            {par.afinidad}% match
                          </span>
                        </div>

                        <h3 className="text-base font-bold text-white">
                          {par.id_empresa} · {par.sector}
                        </h3>
                        <p className="text-xs text-purple-200/75 leading-relaxed">
                          {par.motivo}
                        </p>

                        <div className="flex flex-wrap gap-1.5 pt-1">
                          <span className="text-[10px] font-semibold px-2.5 py-1 rounded-full bg-[#3B00B9]/50 border border-[#5B21B6]/60 text-purple-100">
                            {par.tipo_membresia}
                          </span>
                          <span className="text-[10px] font-semibold px-2.5 py-1 rounded-full bg-white/10 text-purple-100">
                            {par.ciudad}
                          </span>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleMarcarPar(key, par.id_empresa)}
                        className={`w-full py-2 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                          conectada
                            ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40"
                            : "bg-white/10 hover:bg-white/15 text-white border border-white/15"
                        }`}
                      >
                        {conectada ? (
                          <>
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Introducción solicitada</span>
                          </>
                        ) : (
                          <span>Sugerir espacio en común</span>
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}