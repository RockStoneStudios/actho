"use client";

import { useState, useMemo } from "react";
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
} from "lucide-react";

interface ExperienciaRecomendada {
  id: string;
  titulo: string;
  linea: "Anticipar" | "Evento grande" | "Foro" | "Pares";
  experiencia: string;
  modalidad: "Presencial" | "Virtual" | "Híbrido";
  afinidad: number;
  motivo: string;
}

interface ParRecomendado {
  id_empresa: string;
  empresa: string;
  ciudad: string;
  nivel: "Élite" | "Corporativo" | "Pyme" | "Academia";
  afinidad: number;
  temasComunes: string[];
  motivoConexion: string;
}

interface PerfilEmpresaGrafo {
  id_empresa: string;
  empresa: string;
  ciudad: string;
  nivel: "Élite" | "Corporativo" | "Pyme" | "Academia";
  riesgo: "Alto" | "Medio" | "Bajo";
  intereses: string[];
  experiencias: ExperienciaRecomendada[];
  pares: ParRecomendado[];
}

const perfilesGrafoMock: PerfilEmpresaGrafo[] = [
  {
    id_empresa: "EMP-0181",
    empresa: "Grupo Argos S.A.",
    ciudad: "Medellín",
    nivel: "Corporativo",
    riesgo: "Alto",
    intereses: [
      "Inteligencia artificial aplicada a talento humano",
      "Liderazgo y desarrollo de líderes",
      "Analítica de personas y datos en TH",
    ],
    experiencias: [
      {
        id: "EXP-2027-01",
        titulo: "Laboratorio Práctico: IA Generativa y People Analytics",
        linea: "Anticipar",
        experiencia: "Inteligencia artificial",
        modalidad: "Presencial",
        afinidad: 96,
        motivo:
          "Coincide con 2 temas de interés declarados y compensa baja asistencia reciente para prevenir riesgo de renovación.",
      },
      {
        id: "EXP-2027-02",
        titulo: "HR Detox: Conversaciones de Liderazgo Directivo",
        linea: "Pares",
        experiencia: "Actho de Liderar",
        modalidad: "Presencial",
        afinidad: 91,
        motivo:
          "Alta afinidad con empresas corporativas de Medellín con retos similares en formación de líderes.",
      },
      {
        id: "EXP-2027-03",
        titulo: "Actualización Normativa Laboral y Negociación Colectiva",
        linea: "Anticipar",
        experiencia: "Actho Legislativo",
        modalidad: "Virtual",
        afinidad: 84,
        motivo:
          "Complementa su ruta anual en formato virtual de rápida adopción para el equipo de TH.",
      },
    ],
    pares: [
      {
        id_empresa: "EMP-0156",
        empresa: "Bancolombia",
        ciudad: "Medellín",
        nivel: "Élite",
        afinidad: 94,
        temasComunes: [
          "Analítica de personas y datos en TH",
          "Liderazgo y desarrollo de líderes",
        ],
        motivoConexion:
          "Misma plaza en Medellín y alto cruce en iniciativas de analítica aplicada a talento humano.",
      },
      {
        id_empresa: "EMP-0118",
        empresa: "Sura Asset Management",
        ciudad: "Medellín",
        nivel: "Élite",
        afinidad: 89,
        temasComunes: ["Inteligencia artificial aplicada a talento humano"],
        motivoConexion:
          "Comparte participación en espacios de transformación cultural y adopción de IA.",
      },
    ],
  },
  {
    id_empresa: "EMP-0118",
    empresa: "Alpina Productos Alimenticios",
    ciudad: "Bogotá",
    nivel: "Élite",
    riesgo: "Medio",
    intereses: [
      "Cultura organizacional y gestión del cambio",
      "Bienestar y salud mental en el trabajo",
      "Legislación laboral y reforma laboral",
    ],
    experiencias: [
      {
        id: "EXP-2027-04",
        titulo: "Comunidad Mujeres HR: Cultura y Equidad en Acción",
        linea: "Pares",
        experiencia: "Comunidad Mujeres que transforman (Mujeres HR)",
        modalidad: "Presencial",
        afinidad: 95,
        motivo:
          "Alta coincidencia con su enfoque de cultura organizacional y redes de liderazgo femenino.",
      },
      {
        id: "EXP-2027-05",
        titulo: "Foro Nacional de Bienestar y Sostenibilidad del Talento",
        linea: "Foro",
        experiencia: "General / Foro",
        modalidad: "Híbrido",
        afinidad: 90,
        motivo:
          "Alineado con su prioridad en bienestar laboral y retención de equipos operativos y administrativos.",
      },
    ],
    pares: [
      {
        id_empresa: "EMP-0269",
        empresa: "Bavaria & CIA",
        ciudad: "Bogotá",
        nivel: "Corporativo",
        afinidad: 92,
        temasComunes: [
          "Legislación laboral y reforma laboral",
          "Bienestar y salud mental en el trabajo",
        ],
        motivoConexion:
          "Ambos cuentan con equipos robustos en Bogotá y participación activa en foros de gestión humana.",
      },
    ],
  },
  {
    id_empresa: "EMP-0269",
    empresa: "Colombina S.A.",
    ciudad: "Cali",
    nivel: "Corporativo",
    riesgo: "Alto",
    intereses: [
      "Nómina, compensación y beneficios",
      "Legislación laboral y reforma laboral",
    ],
    experiencias: [
      {
        id: "EXP-2027-06",
        titulo: "Sesión Técnica: Compensación Total y Ajustes Normativos",
        linea: "Anticipar",
        experiencia: "Actho Legislativo",
        modalidad: "Virtual",
        afinidad: 94,
        motivo:
          "Responde directamente a sus prioridades de compensación y cumplimiento laboral sin desplazamiento.",
      },
      {
        id: "EXP-2027-07",
        titulo: "Encuentro Regional de Líderes de Talento",
        linea: "Evento grande",
        experiencia: "Actho de Liderar",
        modalidad: "Presencial",
        afinidad: 86,
        motivo:
          "Recomendado para reactivar vinculación presencial ante alertas tempranas de renovación.",
      },
    ],
    pares: [
      {
        id_empresa: "EMP-0181",
        empresa: "Grupo Argos S.A.",
        ciudad: "Medellín",
        nivel: "Corporativo",
        afinidad: 85,
        temasComunes: ["Legislación laboral y reforma laboral"],
        motivoConexion:
          "Comparten retos de escala corporativa y actualización en marco normativo laboral.",
      },
    ],
  },
];

export default function RecomendacionesPage() {
  const [selectedId, setSelectedId] = useState<string>(perfilesGrafoMock[0].id_empresa);
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [minAfinidad, setMinAfinidad] = useState<number>(80);
  const [lineaFilter, setLineaFilter] = useState<string>("Todas");
  const [invitedIds, setInvitedIds] = useState<Record<string, boolean>>({});

  const empresasFiltradasBusqueda = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return perfilesGrafoMock;
    return perfilesGrafoMock.filter(
      (emp) =>
        emp.empresa.toLowerCase().includes(q) ||
        emp.ciudad.toLowerCase().includes(q) ||
        emp.id_empresa.toLowerCase().includes(q)
    );
  }, [searchTerm]);

  const empresaActiva = useMemo(() => {
    return (
      perfilesGrafoMock.find((e) => e.id_empresa === selectedId) ||
      empresasFiltradasBusqueda[0] ||
      perfilesGrafoMock[0]
    );
  }, [selectedId, empresasFiltradasBusqueda]);

  const experienciasFiltradas = useMemo(() => {
    return empresaActiva.experiencias.filter((exp) => {
      const matchAfinidad = exp.afinidad >= minAfinidad;
      const matchLinea = lineaFilter === "Todas" || exp.linea === lineaFilter;
      return matchAfinidad && matchLinea;
    });
  }, [empresaActiva, minAfinidad, lineaFilter]);

  const paresFiltrados = useMemo(() => {
    return empresaActiva.pares.filter((par) => par.afinidad >= minAfinidad);
  }, [empresaActiva, minAfinidad]);

  const toggleAccion = (key: string) => {
    setInvitedIds((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-12">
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
            estado de cartera para sugerir experiencias de la oferta 2027 y pares
            estratégicos.
          </p>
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
            min={60}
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

      {/* Layout Principal: Selector de Empresa (Izquierda) + Grafo y Sugerencias (Derecha) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Columna Izquierda: Buscador y Lista de Organizaciones */}
        <div className="lg:col-span-4 space-y-4">
          <div className="p-4 rounded-2xl bg-[#120929] border border-[#2B1959] space-y-3">
            <label className="block text-xs font-bold uppercase tracking-wider text-purple-300/70">
              Seleccionar Organización
            </label>

            <div className="relative">
              <Search className="w-4 h-4 text-purple-300/60 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Buscar por empresa, ID o ciudad..."
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#1A0D3B] border border-[#341E6B] text-xs text-white placeholder:text-purple-300/40 focus:border-[#FF5500] focus:outline-none"
              />
            </div>

            <div className="space-y-2 pt-1">
              {empresasFiltradasBusqueda.map((emp) => {
                const isSelected = emp.id_empresa === empresaActiva.id_empresa;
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
                          emp.riesgo === "Alto"
                            ? "bg-rose-500/20 text-rose-300 border border-rose-500/40"
                            : emp.riesgo === "Medio"
                            ? "bg-amber-500/20 text-amber-200 border border-amber-500/40"
                            : "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40"
                        }`}
                      >
                        Riesgo {emp.riesgo}
                      </span>
                    </div>
                    <p className="font-bold text-sm mt-1">{emp.empresa}</p>
                    <p className="text-[11px] text-purple-200/65 mt-0.5">
                      {emp.ciudad} · {emp.nivel}
                    </p>
                  </button>
                );
              })}

              {empresasFiltradasBusqueda.length === 0 && (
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
                Cypher Ready
              </span>
            </div>

            <div className="p-4 rounded-xl bg-[#0B061A] border border-[#2B1959] space-y-3">
              <div className="flex items-center gap-2.5 p-2.5 rounded-lg bg-[#3B00B9]/35 border border-[#5B21B6]">
                <Building2 className="w-4 h-4 text-[#FF5500] shrink-0" />
                <div className="min-w-0">
                  <p className="text-xs font-extrabold text-white truncate">
                    {empresaActiva.empresa}
                  </p>
                  <p className="text-[10px] text-purple-200/70">
                    Nodo Central · {empresaActiva.ciudad}
                  </p>
                </div>
              </div>

              <div className="pl-4 border-l-2 border-dashed border-[#4A00E0] space-y-2.5">
                {empresaActiva.intereses.map((tema, i) => (
                  <div
                    key={i}
                    className="flex items-center gap-2 text-[11px] text-purple-200/85"
                  >
                    <GitBranch className="w-3.5 h-3.5 text-[#00D4FF] shrink-0" />
                    <span className="truncate">[:INTERESADO_EN] → {tema}</span>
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
                  <strong className="text-white">{empresaActiva.empresa}</strong>
                </p>
              </div>
              <span className="text-xs font-bold text-[#00D4FF]">
                {experienciasFiltradas.length} sugerencias
              </span>
            </div>

            {experienciasFiltradas.length === 0 ? (
              <div className="p-6 rounded-xl bg-[#1A0D3B]/50 border border-[#2B1959] text-center text-xs text-purple-200/70">
                Ajusta el umbral de afinidad o el filtro de línea para ver más
                experiencias.
              </div>
            ) : (
              <div className="space-y-3.5">
                {experienciasFiltradas.map((exp) => {
                  const key = `exp-${empresaActiva.id_empresa}-${exp.id}`;
                  const marcada = !!invitedIds[key];

                  return (
                    <div
                      key={exp.id}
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
                        {exp.motivo}
                      </p>

                      <div className="pt-2 flex items-center justify-end">
                        <button
                          type="button"
                          onClick={() => toggleAccion(key)}
                          className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                            marcada
                              ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40"
                              : "bg-[#FF5500] hover:bg-[#e04b00] text-white"
                          }`}
                        >
                          {marcada ? (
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
                  Organizaciones con intereses o desafíos complementarios para
                  mesas de trabajo y espacios de pares
                </p>
              </div>
            </div>

            {paresFiltrados.length === 0 ? (
              <div className="p-6 rounded-xl bg-[#1A0D3B]/50 border border-[#2B1959] text-center text-xs text-purple-200/70">
                No hay conexiones de pares por encima del {minAfinidad}% de
                afinidad con los filtros actuales.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {paresFiltrados.map((par) => {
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
                          {par.empresa}
                        </h3>
                        <p className="text-xs text-purple-200/75 leading-relaxed">
                          {par.motivoConexion}
                        </p>

                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {par.temasComunes.map((tema) => (
                            <span
                              key={tema}
                              className="text-[10px] font-semibold px-2.5 py-1 rounded-full bg-[#3B00B9]/50 border border-[#5B21B6]/60 text-purple-100"
                            >
                              {tema}
                            </span>
                          ))}
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => toggleAccion(key)}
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