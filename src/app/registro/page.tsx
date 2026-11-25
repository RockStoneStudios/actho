"use client";

import { useState } from "react";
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
} from "lucide-react";

// --- CATÁLOGOS OFICIALES EXTRAÍDOS DE LOS ARCHIVOS ACTHO ---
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

// --- ESQUEMAS DE VALIDACIÓN ZOD ---
const afiliadoSchema = z.object({
  id_empresa: z
    .string()
    .min(4, "Ingresa el NIT o código de empresa (ej. 900123456)"),
  razon_social: z.string().min(3, "La razón social es obligatoria"),
  ciudad: z.enum(CIUDADES_NORMALIZADAS),
  nivel_membresia: z.enum(["Conectar", "Crecer", "Liderar"]),
  kam_asignado: z.enum(["KAM A - Laura Gómez", "KAM B - Carolina Ruiz", "KAM C - Sofía Castro"]),
  fecha_renovacion: z.string().min(1, "Selecciona la fecha de vencimiento"),
  contacto_principal: z.string().min(3, "Nombre del contacto obligatorio"),
  correo_corporativo: z.string().email("Ingresa un correo corporativo válido"),
  autorizacion_datos: z.boolean().refine((v) => v === true, {
    message: "Debes confirmar la autorización de tratamiento de datos (Habeas Data)",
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
  es_afiliado: z.enum(["Sí, soy afiliado", "No soy afiliado"]),
  interes_afiliarse: z.enum(["Sí, me interesa", "Tal vez más adelante", "No aplica (ya soy afiliado)"]),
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
  const [formTab, setFormTab] = useState<"afiliado" | "asistencia" | "encuesta">("afiliado");
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Hooks de formularios
  const formAfiliado = useForm<AfiliadoForm>({
    resolver: zodResolver(afiliadoSchema),
    defaultValues: {
      ciudad: "Bogotá",
      nivel_membresia: "Conectar",
      kam_asignado: "KAM A - Laura Gómez",
      autorizacion_datos: true,
    },
  });

  const formAsistencia = useForm<AsistenciaForm>({
    resolver: zodResolver(asistenciaSchema),
    defaultValues: {
      linea_oferta_2027: "Anticipar",
      experiencia_detalle: "Actho Legislativo",
      modalidad: "Presencial",
      es_afiliado: "Sí, es afiliado",
      nivel_cargo: "Dirección / Gerencia",
      costo: "Sin costo",
      autorizacion_datos: true,
    },
  });

  const formEncuesta = useForm<EncuestaForm>({
    resolver: zodResolver(encuestaSchema),
    defaultValues: {
      es_afiliado: "Sí, soy afiliado",
      interes_afiliarse: "No aplica (ya soy afiliado)",
      modalidad_participacion: "Presencial",
      nps_score: 9,
      calificacion_expositor: 5,
      calificacion_contenido: 5,
      tema_proximo: TEMAS_INTERES[0],
    },
  });

  const npsActual = formEncuesta.watch("nps_score");

  const handleSuccess = (mensaje: string, resetFn: () => void) => {
    setSuccessMsg(mensaje);
    resetFn();
    setTimeout(() => setSuccessMsg(null), 5000);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-12">
      {/* Header */}
      <div className="p-6 rounded-2xl bg-[#120929] border border-[#2B1959] flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#FF5500]">
            Fuente Única de Verdad · Validación Zod
          </span>
          <h1 className="text-2xl md:text-3xl font-extrabold text-white mt-1">
            Captura Limpia de Información
          </h1>
          <p className="text-xs md:text-sm text-purple-200/70 mt-1">
            Evita ciudades duplicadas, NITs vacíos y registros sin llave única antes de guardar en PostgreSQL.
          </p>
        </div>

        <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-xs font-semibold text-emerald-300 shrink-0">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          <span>Catálogos 2027 Homologados</span>
        </div>
      </div>

      {/* Alerta de guardado exitoso */}
      {successMsg && (
        <div className="p-4 rounded-xl bg-emerald-500/15 border border-emerald-500/40 flex items-center gap-3 text-sm font-semibold text-emerald-300">
          <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
          <span>{successMsg}</span>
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
            <p className="text-[11px] opacity-75">BD Maestra y KAM</p>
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
            <p className="text-[11px] opacity-75">Oferta 2027 y Cargo</p>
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
            <p className="text-[11px] opacity-75">NPS y Temas Futuros</p>
          </div>
        </button>
      </div>

      {/* FORMULARIO 1: AFILIADO / EMPRESA */}
      {formTab === "afiliado" && (
        <form
          onSubmit={formAfiliado.handleSubmit((data) => {
            console.log("Payload Afiliado -> FastAPI:", data);
            handleSuccess(
              `Organización "${data.razon_social}" validada y lista para guardar en PostgreSQL.`,
              () => formAfiliado.reset()
            );
          })}
          className="p-6 md:p-8 rounded-2xl bg-[#120929] border border-[#2B1959] space-y-6"
        >
          <h2 className="text-lg font-bold text-white border-b border-[#2B1959] pb-3">
            Registro / Actualización de Organización Afiliada
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs font-semibold text-purple-200 mb-1.5">
                NIT / ID Empresa (Llave Única) *
              </label>
              <input
                {...formAfiliado.register("id_empresa")}
                placeholder="Ej: 9001234561"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#1A0D3B] border border-[#341E6B] text-sm text-white focus:border-[#FF5500] focus:outline-none"
              />
              {formAfiliado.formState.errors.id_empresa && (
                <p className="text-xs text-rose-400 mt-1 flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5" />
                  {formAfiliado.formState.errors.id_empresa.message}
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-purple-200 mb-1.5">
                Razón Social *
              </label>
              <input
                {...formAfiliado.register("razon_social")}
                placeholder="Nombre oficial de la empresa"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#1A0D3B] border border-[#341E6B] text-sm text-white focus:border-[#FF5500] focus:outline-none"
              />
              {formAfiliado.formState.errors.razon_social && (
                <p className="text-xs text-rose-400 mt-1">
                  {formAfiliado.formState.errors.razon_social.message}
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-purple-200 mb-1.5">
                Ciudad Principal (Normalizada) *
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

                      <div>
                          <label className="block text-xs font-semibold text-purple-200 mb-1.5">
                              Nivel de Membresía *
                          </label>
             
                          <select
                              {...formAfiliado.register("nivel_membresia")}
                              className="w-full px-3.5 py-2.5 rounded-xl bg-[#1A0D3B] border border-[#341E6B] text-sm text-white focus:border-[#FF5500] focus:outline-none"
                          >
                              <option value="Conectar">Conectar</option>
                              <option value="Crecer">Crecer</option>
                              <option value="Liderar">Liderar</option>
                          </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-purple-200 mb-1.5">
                Ejecutiva de Cuenta (KAM) *
              </label>
              <select
                {...formAfiliado.register("kam_asignado")}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#1A0D3B] border border-[#341E6B] text-sm text-white focus:border-[#FF5500] focus:outline-none"
              >
                <option value="KAM A - Laura Gómez">KAM A - Laura Gómez</option>
                <option value="KAM B - Carolina Ruiz">KAM B - Carolina Ruiz</option>
                <option value="KAM C - Sofía Castro">KAM C - Sofía Castro</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-purple-200 mb-1.5">
                Fecha Próxima Renovación *
              </label>
              <input
                type="date"
                {...formAfiliado.register("fecha_renovacion")}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#1A0D3B] border border-[#341E6B] text-sm text-white focus:border-[#FF5500] focus:outline-none"
              />
              {formAfiliado.formState.errors.fecha_renovacion && (
                <p className="text-xs text-rose-400 mt-1">
                  {formAfiliado.formState.errors.fecha_renovacion.message}
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-purple-200 mb-1.5">
                Contacto Principal TH *
              </label>
              <input
                {...formAfiliado.register("contacto_principal")}
                placeholder="Nombre y apellido"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#1A0D3B] border border-[#341E6B] text-sm text-white focus:border-[#FF5500] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-purple-200 mb-1.5">
                Correo Corporativo *
              </label>
              <input
                type="email"
                {...formAfiliado.register("correo_corporativo")}
                placeholder="talento@empresa.com.co"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#1A0D3B] border border-[#341E6B] text-sm text-white focus:border-[#FF5500] focus:outline-none"
              />
              {formAfiliado.formState.errors.correo_corporativo && (
                <p className="text-xs text-rose-400 mt-1">
                  {formAfiliado.formState.errors.correo_corporativo.message}
                </p>
              )}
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
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#FF5500] hover:bg-[#e04b00] text-white font-bold text-sm shadow-lg shadow-[#FF5500]/25 transition-all cursor-pointer"
          >
            <Send className="w-4 h-4" />
            <span>Guardar Afiliado Limpio</span>
          </button>
        </form>
      )}

      {/* FORMULARIO 2: ASISTENCIA A EVENTOS */}
      {formTab === "asistencia" && (
        <form
          onSubmit={formAsistencia.handleSubmit((data) => {
            console.log("Payload Asistencia -> FastAPI:", data);
            handleSuccess(
              `Asistencia de "${data.nombre_asistente}" registrada en línea "${data.linea_oferta_2027}".`,
              () => formAsistencia.reset()
            );
          })}
          className="p-6 md:p-8 rounded-2xl bg-[#120929] border border-[#2B1959] space-y-6"
        >
          <h2 className="text-lg font-bold text-white border-b border-[#2B1959] pb-3">
            Registro de Participación en Experiencia (Homologación 2027)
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
                  className="w-full px-3 py-2.5 rounded-xl bg-[#1A0D3B] border border-[#341E6B] text-sm text-white focus:border-[#FF5500] focus:outline-none"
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
                  className="w-full px-3 py-2.5 rounded-xl bg-[#1A0D3B] border border-[#341E6B] text-sm text-white focus:border-[#FF5500] focus:outline-none"
                >
                  <option value="Sin costo">Sin costo</option>
                  <option value="Con costo">Con costo</option>
                </select>
              </div>
            </div>
          </div>

          <button
            type="submit"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#00D4FF] hover:bg-[#00bce3] text-[#0B061A] font-extrabold text-sm shadow-lg transition-all cursor-pointer"
          >
            <Send className="w-4 h-4" />
            <span>Registrar Asistencia</span>
          </button>
        </form>
      )}

      {/* FORMULARIO 3: ENCUESTA POST-EVENTO Y NPS */}
      {formTab === "encuesta" && (
        <form
          onSubmit={formEncuesta.handleSubmit((data) => {
            console.log("Payload Encuesta -> FastAPI:", data);
            handleSuccess(
              `Encuesta registrada con NPS ${data.nps_score}/10. Alimentando motor de afinidad Neo4j.`,
              () => formEncuesta.reset()
            );
          })}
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
            </div>

            {/* Selector visual de NPS 0 a 10 */}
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
                {...formEncuesta.register("calificacion_expositor", { valueAsNumber: true })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#1A0D3B] border border-[#341E6B] text-sm text-white"
              >
                {[5, 4, 3, 2, 1].map((n) => (
                  <option key={n} value={n}>
                    {n} - {n === 5 ? "Excelente" : n === 4 ? "Bueno" : n === 3 ? "Aceptable" : "Por mejorar"}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-purple-200 mb-1.5">
                Tema Prioritario para Próximos Espacios (Alimenta Neo4j)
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
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#FF5500] hover:bg-[#e04b00] text-white font-bold text-sm shadow-lg shadow-[#FF5500]/25 transition-all cursor-pointer"
          >
            <Send className="w-4 h-4" />
            <span>Enviar Encuesta y Actualizar Perfil</span>
          </button>
        </form>
      )}
    </div>
  );
}