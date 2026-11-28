"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Building2,
  CalendarCheck,
  MessageSquareHeart,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  Send,
  X,
} from "lucide-react";
import {
  crearAfiliado,
  registrarAsistencia,
  registrarEncuesta,
} from "@/lib/api";

const CIUDADES_NORMALIZADAS = [
  "Bogotá",
  "Medellín",
  "Cali",
  "Barranquilla",
  "Envigado",
  "Cota",
  "Bucaramanga",
  "Cartagena",
  "Otra",
] as const;

const TIPOS_MEMBRESIA = [
  "Empresa",
  "Consultoras",
  "Corporativa Estándar",
  "Persona Natural",
  "Personal Estándar",
  "Personal Premium",
  "Consultor/Vendor Estándar",
  "Universidades",
] as const;

const CATEGORIAS_MEMBRESIA = [
  "Empresas",
  "Estándar",
  "Premium",
  "Persona Natural",
  "Consultoras",
  "Estándar Colaborador",
  "Personal",
] as const;

const NIVELES_CARGO = [
  "Alta dirección (C-level / VP)",
  "Dirección / Gerencia",
  "Jefatura / Coordinación",
  "Profesional / Analista / Consultor",
  "Estudiante / Practicante",
  "Otro",
] as const;

const LINEAS_OFERTA_2027 = [
  "Anticipar",
  "Evento grande",
  "Foro",
  "Pares",
] as const;

const EXPERIENCIAS_ACTHO = [
  "Actho Legislativo",
  "Actho de Liderar",
  "Comunidad Mujeres que transforman (Mujeres HR)",
  "Actho de Autoridad",
  "Inteligencia artificial",
  "Actho de Valentía",
  "General / Foro",
] as const;

const TEMAS_INTERES = [
  "Inteligencia artificial aplicada a talento humano",
  "Legislación laboral y reforma laboral",
  "Nómina, compensación y beneficios",
  "Liderazgo y desarrollo de líderes",
  "Cultura organizacional y gestión del cambio",
  "Bienestar y salud mental en el trabajo",
  "Analítica de personas y datos en TH",
];

// Esquema alineado con AfiliadoCreate en FastAPI
const afiliadoSchema = z.object({
  id_registro: z
    .string()
    .trim()
    .regex(
      /^R-\d{4,}$/,
      "Formato inválido. Debe iniciar con R- y mínimo 4 números (ej: R-2001)"
    ),
  id_empresa: z.string().min(5, "Ingresa un NIT válido o código EMP-XXXX (mínimo 5 caracteres)"),
  ejecutiva_cuenta: z.string().min(2, "Ingresa la ejecutiva de cuenta"),
  tipo_membresia: z.enum(TIPOS_MEMBRESIA),
  categoria_membresia: z.enum(CATEGORIAS_MEMBRESIA),
  sector_economico: z.string().min(3, "El sector económico es obligatorio"),
  ciudad: z.string().min(3, "La ciudad es obligatoria"),
  departamento: z.string().optional(),
  tamano_empresa: z.string().optional(),
  fecha_afiliacion: z.string().optional(),
  fecha_expiracion: z.string().optional(),
  estado_membresia: z.enum(["Activo", "Cancelado"]),
  es_afiliado_activo: z.enum(["Sí", "No"]),
  autorizacion_datos: z.boolean().refine((v) => v === true, {
    message: "Debes confirmar la autorización de tratamiento de datos",
  }),
});

const asistenciaSchema = z.object({
  nombre_evento: z.string().min(4, "Selecciona o escribe el nombre del evento"),
  linea_oferta_2027: z.enum(LINEAS_OFERTA_2027),
  experiencia_detalle: z.enum(EXPERIENCIAS_ACTHO),
  modalidad: z.enum(["Presencial", "Virtual", "Híbrido"]),
  es_afiliado: z.enum(["Sí, es afiliado", "No afiliado (Lead)"]),
  id_empresa: z.string().min(2, "Indica NIT/ID de empresa o 'EXTERNO'"),
  nombre_asistente: z.string().min(3, "Nombre completo obligatorio"),
  correo_asistente: z.string().email("Correo inválido"),
  nivel_cargo: z.enum(NIVELES_CARGO),
  costo: z.enum(["Sin costo", "Con costo"]),
  autorizacion_datos: z.boolean().refine((v) => v === true, {
    message: "Autorización de datos requerida",
  }),
});

const encuestaSchema = z.object({
  nombre_evento: z.string().min(4, "Indica el evento evaluado"),
  correo_participante: z.string().email("Correo válido requerido"),
  id_empresa: z.string().optional(),
  ciudad: z.string().optional(),
  es_afiliado: z.enum(["Sí, soy afiliado", "No soy afiliado"]),
  interes_afiliarse: z.enum([
    "Sí, me interesa",
    "Tal vez más adelante",
    "No aplica (ya soy afiliado)",
  ]),
  modalidad_participacion: z.enum(["Presencial", "Virtual"]),
  nps_score: z.number().min(0).max(10),
  calificacion_expositor: z.number().min(1).max(5),
  calificacion_contenido: z.number().min(1).max(5),
  tema_proximo: z.string().min(3, "Selecciona un tema de interés"),
  comentario_mejora: z.string().optional(),
});

type AfiliadoForm = z.infer<typeof afiliadoSchema>;
type AsistenciaForm = z.infer<typeof asistenciaSchema>;
type EncuestaForm = z.infer<typeof encuestaSchema>;

export default function RegistroPage() {
  const [formTab, setFormTab] = useState<"afiliado" | "asistencia" | "encuesta">(
    "afiliado"
  );
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [guardandoAfiliado, setGuardandoAfiliado] = useState(false);
  const [guardandoAsistencia, setGuardandoAsistencia] = useState(false);
  const [guardandoEncuesta, setGuardandoEncuesta] = useState(false);

  const formAfiliado = useForm<AfiliadoForm>({
    resolver: zodResolver(afiliadoSchema),
    defaultValues: {
      id_registro: "",
      id_empresa: "",
      ejecutiva_cuenta: "Sin asignar (cuenta ACTHO)",
      tipo_membresia: "Empresa",
      categoria_membresia: "Empresas",
      sector_economico: "",
      ciudad: "Medellín",
      departamento: "Antioquia",
      tamano_empresa: "Mediana",
      fecha_afiliacion: "",
      fecha_expiracion: "",
      estado_membresia: "Activo",
      es_afiliado_activo: "Sí",
      autorizacion_datos: true,
    },
  });

  useEffect(() => {
    formAfiliado.setValue(
      "fecha_afiliacion",
      new Date().toISOString().slice(0, 10)
    );
  }, [formAfiliado]);

  const formAsistencia = useForm<AsistenciaForm>({
    resolver: zodResolver(asistenciaSchema),
    defaultValues: {
      nombre_evento: "",
      linea_oferta_2027: "Anticipar",
      experiencia_detalle: "Actho Legislativo",
      modalidad: "Presencial",
      es_afiliado: "Sí, es afiliado",
      id_empresa: "",
      nombre_asistente: "",
      correo_asistente: "",
      nivel_cargo: "Dirección / Gerencia",
      costo: "Sin costo",
      autorizacion_datos: true,
    },
  });

  const formEncuesta = useForm<EncuestaForm>({
    resolver: zodResolver(encuestaSchema),
    defaultValues: {
      nombre_evento: "",
      correo_participante: "",
      id_empresa: "",
      ciudad: "Bogotá",
      es_afiliado: "Sí, soy afiliado",
      interes_afiliarse: "No aplica (ya soy afiliado)",
      modalidad_participacion: "Presencial",
      nps_score: 9,
      calificacion_expositor: 5,
      calificacion_contenido: 5,
      tema_proximo: TEMAS_INTERES[0],
      comentario_mejora: "",
    },
  });

  const npsActual = formEncuesta.watch("nps_score");

  const notifySuccess = (mensaje: string) => {
    setErrorMsg(null);
    setSuccessMsg(mensaje);
    window.scrollTo({ top: 0, behavior: "smooth" });
    setTimeout(() => setSuccessMsg(null), 7000);
  };

  const notifyError = (mensaje: string) => {
    setSuccessMsg(null);
    setErrorMsg(mensaje);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const onSubmitAfiliado = async (data: AfiliadoForm) => {
    setGuardandoAfiliado(true);
    setErrorMsg(null);
    try {
      const res = await crearAfiliado({
        id_registro: data.id_registro.trim(),
        id_empresa: data.id_empresa.trim(),
        ejecutiva_cuenta: data.ejecutiva_cuenta.trim(),
        tipo_membresia: data.tipo_membresia,
        categoria_membresia: data.categoria_membresia,
        sector_economico: data.sector_economico.trim(),
        ciudad: data.ciudad.trim(),
        departamento: data.departamento?.trim() || null,
        tamano_empresa: data.tamano_empresa?.trim() || null,
        fecha_afiliacion: data.fecha_afiliacion || null,
        fecha_expiracion: data.fecha_expiracion || null,
        estado_membresia: data.estado_membresia,
        es_afiliado_activo: data.es_afiliado_activo,
      });

      const idReg = res?.afiliado?.id_registro ?? data.id_registro.trim();
      const idEmp = res?.afiliado?.id_empresa ?? data.id_empresa.trim();
      const tramo = res?.afiliado?.tramo_vencimiento ?? "Calculado automáticamente";

      notifySuccess(
        `Afiliado "${idReg}" (${idEmp}) guardado correctamente · Tramo: ${tramo}.`
      );
      formAfiliado.reset({
        ...formAfiliado.getValues(),
        id_registro: "",
        id_empresa: "",
        sector_economico: "",
        fecha_afiliacion: new Date().toISOString().slice(0, 10),
        fecha_expiracion: "",
      });
    } catch (err) {
      notifyError(
        err instanceof Error ? err.message : "No se pudo guardar el afiliado"
      );
    } finally {
      setGuardandoAfiliado(false);
    }
  };

  const onSubmitAsistencia = async (data: AsistenciaForm) => {
    setGuardandoAsistencia(true);
    setErrorMsg(null);
    try {
      const res = await registrarAsistencia({
        nombre_evento: data.nombre_evento.trim(),
        linea_oferta_2027: data.linea_oferta_2027,
        experiencia_detalle: data.experiencia_detalle,
        modalidad: data.modalidad,
        es_afiliado: data.es_afiliado,
        id_empresa: data.id_empresa.trim(),
        nombre_asistente: data.nombre_asistente.trim(),
        correo_asistente: data.correo_asistente.trim(),
        nivel_cargo: data.nivel_cargo,
        costo: data.costo,
        autorizacion_datos: data.autorizacion_datos,
      });

      const idAsist = res?.asistencia?.id ?? "Nuevo";
      const tipo = res?.asistencia?.es_afiliado_db
        ? "Afiliado verificado"
        : "Lead externo";
      const linea = res?.asistencia?.linea_oferta_2027 ?? data.linea_oferta_2027;

      notifySuccess(
        `Asistencia #${idAsist} registrada (${tipo}) · Línea: ${linea}.`
      );
      formAsistencia.reset();
    } catch (err) {
      notifyError(
        err instanceof Error ? err.message : "No se pudo registrar la asistencia"
      );
    } finally {
      setGuardandoAsistencia(false);
    }
  };

  const onSubmitEncuesta = async (data: EncuestaForm) => {
    setGuardandoEncuesta(true);
    setErrorMsg(null);
    try {
      const res = await registrarEncuesta({
        nombre_evento: data.nombre_evento.trim(),
        correo_participante: data.correo_participante.trim(),
        id_empresa: data.id_empresa?.trim() || null,
        ciudad: data.ciudad?.trim() || null,
        es_afiliado: data.es_afiliado,
        interes_afiliarse: data.interes_afiliarse,
        modalidad_participacion: data.modalidad_participacion,
        nps_score: data.nps_score,
        calificacion_expositor: data.calificacion_expositor,
        calificacion_contenido: data.calificacion_contenido,
        tema_proximo: data.tema_proximo,
        comentario_mejora: data.comentario_mejora?.trim() || null,
      });

      const idResp = res?.encuesta?.id_respuesta ?? "";
      const nps = res?.encuesta?.puntaje_nps ?? data.nps_score;
      const cat = res?.encuesta?.categoria_nps ?? "Registrada";

      notifySuccess(
        `Encuesta ${idResp} guardada · NPS: ${nps}/10 (${cat}).`
      );
      formEncuesta.reset();
    } catch (err) {
      notifyError(
        err instanceof Error ? err.message : "No se pudo guardar la encuesta"
      );
    } finally {
      setGuardandoEncuesta(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-12">
      {/* Toast flotante siempre visible al guardar */}
      {successMsg && (
        <div className="fixed bottom-6 right-6 z-50 max-w-md p-4 rounded-2xl bg-[#0D2E22] border-2 border-emerald-400 shadow-2xl shadow-emerald-950/80 flex items-start gap-3 text-sm font-semibold text-emerald-200 animate-in fade-in slide-in-from-bottom-4">
          <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
          <span className="flex-1">{successMsg}</span>
          <button
            type="button"
            onClick={() => setSuccessMsg(null)}
            className="text-emerald-300/70 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {errorMsg && (
        <div className="fixed bottom-6 right-6 z-50 max-w-md p-4 rounded-2xl bg-[#2E0D18] border-2 border-rose-500 shadow-2xl shadow-rose-950/80 flex items-start gap-3 text-sm font-semibold text-rose-200">
          <AlertCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
          <span className="flex-1">{errorMsg}</span>
          <button
            type="button"
            onClick={() => setErrorMsg(null)}
            className="text-rose-300/70 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      <div className="p-6 rounded-2xl bg-[#120929] border border-[#2B1959] flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#FF5500]">
            Fuente Única de Verdad · Validación en Tiempo Real
          </span>
          <h1 className="text-2xl md:text-3xl font-extrabold text-white mt-1">
            Captura Limpia de Información
          </h1>
          <p className="text-xs md:text-sm text-purple-200/70 mt-1">
            Evita campos vacíos, formatos inconsistentes y registros duplicados antes de ingresar al sistema.
          </p>
        </div>

        <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-xs font-semibold text-emerald-300 shrink-0">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          <span>Validación Activa</span>
        </div>
      </div>

      {successMsg && (
        <div className="p-4 rounded-xl bg-emerald-500/15 border border-emerald-500/40 flex items-center gap-3 text-sm font-semibold text-emerald-300">
          <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="p-4 rounded-xl bg-rose-500/15 border border-rose-500/40 flex items-center gap-3 text-sm font-semibold text-rose-300">
          <AlertCircle className="w-5 h-5 text-rose-400 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Selector de Formulario */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <button
          type="button"
          onClick={() => setFormTab("afiliado")}
          className={`flex items-center gap-3 p-4 rounded-2xl border text-left transition-all cursor-pointer ${
            formTab === "afiliado"
              ? "bg-gradient-to-r from-[#4A00E0] to-[#3B00B9] border-[#FF5500] text-white shadow-lg"
              : "bg-[#120929] border-[#2B1959] text-purple-200/70 hover:text-white"
          }`}
        >
          <Building2 className="w-5 h-5 text-[#FF5500] shrink-0" />
          <div>
            <p className="text-sm font-bold">1. Empresa / Afiliado</p>
            <p className="text-[11px] opacity-75">Maestro de organizaciones</p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setFormTab("asistencia")}
          className={`flex items-center gap-3 p-4 rounded-2xl border text-left transition-all cursor-pointer ${
            formTab === "asistencia"
              ? "bg-gradient-to-r from-[#4A00E0] to-[#3B00B9] border-[#FF5500] text-white shadow-lg"
              : "bg-[#120929] border-[#2B1959] text-purple-200/70 hover:text-white"
          }`}
        >
          <CalendarCheck className="w-5 h-5 text-[#00D4FF] shrink-0" />
          <div>
            <p className="text-sm font-bold">2. Asistencia a Evento</p>
            <p className="text-[11px] opacity-75">Participación en experiencias</p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setFormTab("encuesta")}
          className={`flex items-center gap-3 p-4 rounded-2xl border text-left transition-all cursor-pointer ${
            formTab === "encuesta"
              ? "bg-gradient-to-r from-[#4A00E0] to-[#3B00B9] border-[#FF5500] text-white shadow-lg"
              : "bg-[#120929] border-[#2B1959] text-purple-200/70 hover:text-white"
          }`}
        >
          <MessageSquareHeart className="w-5 h-5 text-emerald-400 shrink-0" />
          <div>
            <p className="text-sm font-bold">3. Encuesta Post-Evento</p>
            <p className="text-[11px] opacity-75">Medición NPS y satisfacción</p>
          </div>
        </button>
      </div>

      {/* FORMULARIO 1: AFILIADO / EMPRESA */}
      {formTab === "afiliado" && (
        <form
          onSubmit={formAfiliado.handleSubmit(onSubmitAfiliado)}
          className="p-6 md:p-8 rounded-2xl bg-[#120929] border border-[#2B1959] space-y-6"
        >
          <h2 className="text-lg font-bold text-white border-b border-[#2B1959] pb-3">
            Registro de Organización Afiliada
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs font-semibold text-purple-200 mb-1.5">
                ID Registro (Llave Única) *
              </label>
              <input
                {...formAfiliado.register("id_registro")}
                placeholder="Ej: REG-2001"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#1A0D3B] border border-[#341E6B] text-sm text-white focus:border-[#FF5500] focus:outline-none"
              />
              {formAfiliado.formState.errors.id_registro && (
                <p className="text-xs text-rose-400 mt-1">
                  {formAfiliado.formState.errors.id_registro.message}
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-purple-200 mb-1.5">
                ID Empresa / NIT *
              </label>
              <input
                {...formAfiliado.register("id_empresa")}
                placeholder="Ej: 9001234561"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#1A0D3B] border border-[#341E6B] text-sm text-white focus:border-[#FF5500] focus:outline-none"
              />
              {formAfiliado.formState.errors.id_empresa && (
                <p className="text-xs text-rose-400 mt-1">
                  {formAfiliado.formState.errors.id_empresa.message}
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-purple-200 mb-1.5">
                Ejecutiva de Cuenta *
              </label>
              <input
                {...formAfiliado.register("ejecutiva_cuenta")}
                placeholder="Ej: Laura Gómez"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#1A0D3B] border border-[#341E6B] text-sm text-white focus:border-[#FF5500] focus:outline-none"
              />
              {formAfiliado.formState.errors.ejecutiva_cuenta && (
                <p className="text-xs text-rose-400 mt-1">
                  {formAfiliado.formState.errors.ejecutiva_cuenta.message}
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-purple-200 mb-1.5">
                Sector Económico *
              </label>
              <input
                {...formAfiliado.register("sector_economico")}
                placeholder="Ej: Servicios / Tecnología / Manufactura"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#1A0D3B] border border-[#341E6B] text-sm text-white focus:border-[#FF5500] focus:outline-none"
              />
              {formAfiliado.formState.errors.sector_economico && (
                <p className="text-xs text-rose-400 mt-1">
                  {formAfiliado.formState.errors.sector_economico.message}
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-purple-200 mb-1.5">
                Tipo de Membresía *
              </label>
              <select
                {...formAfiliado.register("tipo_membresia")}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#1A0D3B] border border-[#341E6B] text-sm text-white focus:border-[#FF5500] focus:outline-none"
              >
                {TIPOS_MEMBRESIA.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-purple-200 mb-1.5">
                Categoría de Membresía *
              </label>
              <select
                {...formAfiliado.register("categoria_membresia")}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#1A0D3B] border border-[#341E6B] text-sm text-white focus:border-[#FF5500] focus:outline-none"
              >
                {CATEGORIAS_MEMBRESIA.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-purple-200 mb-1.5">
                Ciudad *
              </label>
              <select
                {...formAfiliado.register("ciudad")}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#1A0D3B] border border-[#341E6B] text-sm text-white focus:border-[#FF5500] focus:outline-none"
              >
                {CIUDADES_NORMALIZADAS.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-purple-200 mb-1.5">
                  Estado Membresía
                </label>
                <select
                  {...formAfiliado.register("estado_membresia")}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#1A0D3B] border border-[#341E6B] text-sm text-white focus:border-[#FF5500] focus:outline-none"
                >
                  <option value="Activo">Activo</option>
                  <option value="Cancelado">Cancelado</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-purple-200 mb-1.5">
                  Afiliado Activo
                </label>
                <select
                  {...formAfiliado.register("es_afiliado_activo")}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#1A0D3B] border border-[#341E6B] text-sm text-white focus:border-[#FF5500] focus:outline-none"
                >
                  <option value="Sí">Sí</option>
                  <option value="No">No</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-purple-200 mb-1.5">
                Fecha Afiliación
              </label>
              <input
                type="date"
                {...formAfiliado.register("fecha_afiliacion")}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#1A0D3B] border border-[#341E6B] text-sm text-white focus:border-[#FF5500] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-purple-200 mb-1.5">
                Fecha Expiración (calcula tramo automático)
              </label>
              <input
                type="date"
                {...formAfiliado.register("fecha_expiracion")}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#1A0D3B] border border-[#341E6B] text-sm text-white focus:border-[#FF5500] focus:outline-none"
              />
            </div>
          </div>

          <label className="flex items-center gap-3 text-xs text-purple-200 cursor-pointer">
            <input
              type="checkbox"
              {...formAfiliado.register("autorizacion_datos")}
              className="w-4 h-4 accent-[#FF5500]"
            />
            <span>
              Cuenta con autorización de tratamiento de datos personales (Política ACTHO).
            </span>
          </label>

          <button
            type="submit"
            disabled={guardandoAfiliado}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#FF5500] hover:bg-[#e04b00] disabled:opacity-60 text-white font-bold text-sm shadow-lg shadow-[#FF5500]/25 transition-all cursor-pointer"
          >
            <Send className="w-4 h-4" />
            <span>
              {guardandoAfiliado ? "Guardando..." : "Guardar Afiliado Limpio"}
            </span>
          </button>
        </form>
      )}

      {/* FORMULARIO 2: ASISTENCIA A EVENTOS */}
      {formTab === "asistencia" && (
        <form
          onSubmit={formAsistencia.handleSubmit(onSubmitAsistencia)}
          className="p-6 md:p-8 rounded-2xl bg-[#120929] border border-[#2B1959] space-y-6"
        >
          <h2 className="text-lg font-bold text-white border-b border-[#2B1959] pb-3">
            Registro de Participación en Experiencia
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-purple-200 mb-1.5">
                Nombre del Evento / Experiencia *
              </label>
              <input
                {...formAsistencia.register("nombre_evento")}
                placeholder="Ej: Actho de Valentía: Cuando la IA no salió como esperábamos"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#1A0D3B] border border-[#341E6B] text-sm text-white focus:border-[#FF5500] focus:outline-none"
              />
              {formAsistencia.formState.errors.nombre_evento && (
                <p className="text-xs text-rose-400 mt-1">
                  {formAsistencia.formState.errors.nombre_evento.message}
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-purple-200 mb-1.5">
                Línea Oferta 2027 *
              </label>
              <select
                {...formAsistencia.register("linea_oferta_2027")}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#1A0D3B] border border-[#341E6B] text-sm text-white focus:border-[#FF5500] focus:outline-none"
              >
                {LINEAS_OFERTA_2027.map((l) => (
                  <option key={l} value={l}>
                    {l}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-purple-200 mb-1.5">
                Experiencia / Detalle *
              </label>
              <select
                {...formAsistencia.register("experiencia_detalle")}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#1A0D3B] border border-[#341E6B] text-sm text-white focus:border-[#FF5500] focus:outline-none"
              >
                {EXPERIENCIAS_ACTHO.map((exp) => (
                  <option key={exp} value={exp}>
                    {exp}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-purple-200 mb-1.5">
                Condición del Participante *
              </label>
              <select
                {...formAsistencia.register("es_afiliado")}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#1A0D3B] border border-[#341E6B] text-sm text-white focus:border-[#FF5500] focus:outline-none"
              >
                <option value="Sí, es afiliado">Sí, es afiliado</option>
                <option value="No afiliado (Lead)">No afiliado (Lead)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-purple-200 mb-1.5">
                ID Empresa / NIT *
              </label>
              <input
                {...formAsistencia.register("id_empresa")}
                placeholder="Ej: EMP-0156 o 900123456"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#1A0D3B] border border-[#341E6B] text-sm text-white focus:border-[#FF5500] focus:outline-none"
              />
              {formAsistencia.formState.errors.id_empresa && (
                <p className="text-xs text-rose-400 mt-1">
                  {formAsistencia.formState.errors.id_empresa.message}
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-purple-200 mb-1.5">
                Nombre del Asistente *
              </label>
              <input
                {...formAsistencia.register("nombre_asistente")}
                placeholder="Nombre completo"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#1A0D3B] border border-[#341E6B] text-sm text-white focus:border-[#FF5500] focus:outline-none"
              />
              {formAsistencia.formState.errors.nombre_asistente && (
                <p className="text-xs text-rose-400 mt-1">
                  {formAsistencia.formState.errors.nombre_asistente.message}
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-purple-200 mb-1.5">
                Correo Electrónico *
              </label>
              <input
                type="email"
                {...formAsistencia.register("correo_asistente")}
                placeholder="asistente@empresa.com"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#1A0D3B] border border-[#341E6B] text-sm text-white focus:border-[#FF5500] focus:outline-none"
              />
              {formAsistencia.formState.errors.correo_asistente && (
                <p className="text-xs text-rose-400 mt-1">
                  {formAsistencia.formState.errors.correo_asistente.message}
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-purple-200 mb-1.5">
                Nivel de Cargo *
              </label>
              <select
                {...formAsistencia.register("nivel_cargo")}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#1A0D3B] border border-[#341E6B] text-sm text-white focus:border-[#FF5500] focus:outline-none"
              >
                {NIVELES_CARGO.map((cargo) => (
                  <option key={cargo} value={cargo}>
                    {cargo}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-purple-200 mb-1.5">
                  Modalidad
                </label>
                <select
                  {...formAsistencia.register("modalidad")}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#1A0D3B] border border-[#341E6B] text-sm text-white focus:border-[#FF5500] focus:outline-none"
                >
                  <option value="Presencial">Presencial</option>
                  <option value="Virtual">Virtual</option>
                  <option value="Híbrido">Híbrido</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-purple-200 mb-1.5">
                  Costo
                </label>
                <select
                  {...formAsistencia.register("costo")}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#1A0D3B] border border-[#341E6B] text-sm text-white focus:border-[#FF5500] focus:outline-none"
                >
                  <option value="Sin costo">Sin costo</option>
                  <option value="Con costo">Con costo</option>
                </select>
              </div>
            </div>
          </div>

          <label className="flex items-center gap-3 text-xs text-purple-200 cursor-pointer">
            <input
              type="checkbox"
              {...formAsistencia.register("autorizacion_datos")}
              className="w-4 h-4 accent-[#FF5500]"
            />
            <span>
              Cuenta con autorización de tratamiento de datos personales (Política ACTHO).
            </span>
          </label>

          <button
            type="submit"
            disabled={guardandoAsistencia}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#00D4FF] hover:bg-[#00bce3] disabled:opacity-60 text-[#0B061A] font-extrabold text-sm shadow-lg transition-all cursor-pointer"
          >
            <Send className="w-4 h-4" />
            <span>
              {guardandoAsistencia
                ? "Guardando..."
                : "Registrar Asistencia"}
            </span>
          </button>
        </form>
      )}

      {/* FORMULARIO 3: ENCUESTA POST-EVENTO Y NPS */}
      {formTab === "encuesta" && (
        <form
          onSubmit={formEncuesta.handleSubmit(onSubmitEncuesta)}
          className="p-6 md:p-8 rounded-2xl bg-[#120929] border border-[#2B1959] space-y-6"
        >
          <h2 className="text-lg font-bold text-white border-b border-[#2B1959] pb-3">
            Encuesta Post-Evento y Medición NPS
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs font-semibold text-purple-200 mb-1.5">
                Evento Evaluado *
              </label>
              <input
                {...formEncuesta.register("nombre_evento")}
                placeholder="Ej: Foro de Gestión Humana"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#1A0D3B] border border-[#341E6B] text-sm text-white focus:border-[#FF5500] focus:outline-none"
              />
              {formEncuesta.formState.errors.nombre_evento && (
                <p className="text-xs text-rose-400 mt-1">
                  {formEncuesta.formState.errors.nombre_evento.message}
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-purple-200 mb-1.5">
                Correo del Participante *
              </label>
              <input
                type="email"
                {...formEncuesta.register("correo_participante")}
                placeholder="participante@empresa.com"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#1A0D3B] border border-[#341E6B] text-sm text-white focus:border-[#FF5500] focus:outline-none"
              />
              {formEncuesta.formState.errors.correo_participante && (
                <p className="text-xs text-rose-400 mt-1">
                  {formEncuesta.formState.errors.correo_participante.message}
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-purple-200 mb-1.5">
                ID Empresa / NIT (Opcional, cruza con afiliados)
              </label>
              <input
                {...formEncuesta.register("id_empresa")}
                placeholder="Ej: EMP-0156"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#1A0D3B] border border-[#341E6B] text-sm text-white focus:border-[#FF5500] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-purple-200 mb-1.5">
                Ciudad
              </label>
              <select
                {...formEncuesta.register("ciudad")}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#1A0D3B] border border-[#341E6B] text-sm text-white focus:border-[#FF5500] focus:outline-none"
              >
                {CIUDADES_NORMALIZADAS.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-purple-200 mb-1.5">
                Modalidad de Participación
              </label>
              <select
                {...formEncuesta.register("modalidad_participacion")}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#1A0D3B] border border-[#341E6B] text-sm text-white focus:border-[#FF5500] focus:outline-none"
              >
                <option value="Presencial">Presencial</option>
                <option value="Virtual">Virtual</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-purple-200 mb-1.5">
                Estado de Afiliación Reportado
              </label>
              <select
                {...formEncuesta.register("es_afiliado")}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#1A0D3B] border border-[#341E6B] text-sm text-white focus:border-[#FF5500] focus:outline-none"
              >
                <option value="Sí, soy afiliado">Sí, soy afiliado</option>
                <option value="No soy afiliado">No soy afiliado</option>
              </select>
            </div>

            <div className="md:col-span-2 p-4 rounded-xl bg-[#1A0D3B] border border-[#341E6B]">
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-bold text-white">
                  De 0 a 10, ¿qué tan probable es que recomiendes este espacio a un colega?
                </label>
                <span
                  className={`text-xs font-extrabold px-2.5 py-1 rounded-full ${
                    npsActual >= 9
                      ? "bg-emerald-500/20 text-emerald-400"
                      : npsActual >= 7
                      ? "bg-amber-500/20 text-amber-300"
                      : "bg-rose-500/20 text-rose-400"
                  }`}
                >
                  Puntaje: {npsActual} (
                  {npsActual >= 9
                    ? "Promotor"
                    : npsActual >= 7
                    ? "Pasivo"
                    : "Detractor"}
                  )
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={10}
                {...formEncuesta.register("nps_score", { valueAsNumber: true })}
                className="w-full accent-[#FF5500] cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-purple-300/60 mt-1">
                <span>0 (Nada probable)</span>
                <span>5 (Neutral)</span>
                <span>10 (Totalmente probable)</span>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-purple-200 mb-1.5">
                Expositor: Dominio y Claridad (1 a 5)
              </label>
              <select
                {...formEncuesta.register("calificacion_expositor", {
                  valueAsNumber: true,
                })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#1A0D3B] border border-[#341E6B] text-sm text-white"
              >
                {[5, 4, 3, 2, 1].map((n) => (
                  <option key={n} value={n}>
                    {n} -{" "}
                    {n === 5
                      ? "Excelente"
                      : n === 4
                      ? "Bueno"
                      : n === 3
                      ? "Aceptable"
                      : "Por mejorar"}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-purple-200 mb-1.5">
                Contenido y Pertinencia (1 a 5)
              </label>
              <select
                {...formEncuesta.register("calificacion_contenido", {
                  valueAsNumber: true,
                })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#1A0D3B] border border-[#341E6B] text-sm text-white"
              >
                {[5, 4, 3, 2, 1].map((n) => (
                  <option key={n} value={n}>
                    {n} -{" "}
                    {n === 5
                      ? "Excelente"
                      : n === 4
                      ? "Bueno"
                      : n === 3
                      ? "Aceptable"
                      : "Por mejorar"}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-purple-200 mb-1.5">
                Tema Prioritario para Próximos Espacios
              </label>
              <select
                {...formEncuesta.register("tema_proximo")}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#1A0D3B] border border-[#341E6B] text-sm text-white"
              >
                {TEMAS_INTERES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-purple-200 mb-1.5">
                ¿Qué fue lo que más resaltas o qué debemos mejorar?
              </label>
              <textarea
                rows={2}
                {...formEncuesta.register("comentario_mejora")}
                placeholder="Escribe un comentario breve..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#1A0D3B] border border-[#341E6B] text-sm text-white focus:border-[#FF5500] focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={guardandoEncuesta}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#FF5500] hover:bg-[#e04b00] disabled:opacity-60 text-white font-bold text-sm shadow-lg shadow-[#FF5500]/25 transition-all cursor-pointer"
          >
            <Send className="w-4 h-4" />
            <span>
              {guardandoEncuesta
                ? "Guardando..."
                : "Enviar Encuesta y Actualizar Perfil"}
            </span>
          </button>
        </form>
      )}
    </div>
  );
}