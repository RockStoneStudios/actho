export type TipoMembresia =
  | "Empresa"
  | "Consultoras"
  | "Corporativa Estándar"
  | "Persona Natural"
  | "Personal Estándar"
  | "Personal Premium"
  | "Consultor/Vendor Estándar"
  | "Universidades";

export type CategoriaMembresia =
  | "Estándar"
  | "Premium"
  | "Empresas"
  | "Persona Natural"
  | "Consultoras"
  | "Estándar Colaborador"
  | "Personal";

export type EstadoMembresia = "Activo" | "Cancelado";
export type SiNo = "Sí" | "No";

export type TramoVencimiento =
  | "Vencido"
  | "0-30 días"
  | "31-60 días"
  | "61-90 días"
  | "Más de 90 días"
  | "Sin fecha";

export interface DashboardFiltros {
  ciudad?: string | null;
  nivel?: string | null;
  riesgo?: string | null;
  ejecutiva?: string | null;
}

export interface KpisResponse {
  afiliados_activos: number;
  total: number;
  tasa_renovacion: number;
  meta_renovacion: number;
  nps_global: number;
  respuestas_nps: number;
  satisfaccion_post_evento: number;
  satisfaccion_promedio: number;
  respuestas_satisfaccion: number;
  cartera_riesgo_alto: number;
  vencen_30_dias: number;
  tasa_uso_servicios: number;
  empresas_no_afiliadas: number;
}

export interface NpsPorNivelItem {
  tipo_membresia: string;
  total: number;
  tasa_renovacion: number;
  tasa_participacion: number;
  nps_promedio: number | null;
  satisfaccion_promedio: number | null;
}

export interface AsistenciaPorLineaItem {
  linea: string;
  asistentes: number;
  empresas_unicas: number;
  personas_unicas: number;
}

export interface TramoRiesgoItem {
  tramo_vencimiento: string;
  total: number;
}

export interface EjecutivaCarteraItem {
  ejecutiva_cuenta: string;
  total_cartera: number;
  activos: number;
  con_asistencia: number;
  sin_asistencia: number;
  vencen_30d: number;
}

export interface CarteraDetalleItem {
  id_registro: string;
  id_empresa: string;
  ejecutiva_cuenta: string;
  tipo_membresia: string | null;
  categoria_membresia: string | null;
  estado_membresia: string | null;
  fecha_expiracion: string | null;
  dias_para_vencimiento: number | null;
  tramo_vencimiento: string;
  total_asistencias: number;
  personas_distintas: number;
  semaforo_riesgo: string;
}

export interface CarteraRiesgoResponse {
  por_riesgo: TramoRiesgoItem[];
  por_ejecutiva: EjecutivaCarteraItem[];
  detalle: CarteraDetalleItem[];
}

export interface ExperienciaEventoItem {
  numero_evento: number | null;
  fecha_evento: string | null;
  nombre_evento: string;
  linea: string;
  modalidad: string;
  asistentes: number;
  empresas_unicas: number;
  asistentes_afiliados: number;
  asistentes_no_afiliados: number;
}

export interface CargoAsistenciaItem {
  nivel_cargo: string;
  total: number;
}

export interface SatisfaccionModalidadItem {
  modalidad: string;
  total_respuestas: number;
  logistica_plataforma: number | null;
  convocatoria: number | null;
  conferencistas: number | null;
  relevancia_temas: number | null;
  promedio_general: number | null;
}

export interface AspectosPostEvento {
  general: number | null;
  expositor: number | null;
  contenido: number | null;
  recepcion: number | null;
  espacio: number | null;
  tiempo: number | null;
  total_respuestas: number;
}

export interface ExperienciasEventosResponse {
  data: ExperienciaEventoItem[];
  por_cargo: CargoAsistenciaItem[];
  satisfaccion_modalidad: SatisfaccionModalidadItem[];
  aspectos_post_evento: AspectosPostEvento;
}

export interface SegmentoItem {
  codigo: string;
  nombre: string;
  total: number;
  accion: string;
}

export interface AfiliadoCreatePayload {
  id_registro: string;
  id_empresa: string;
  ejecutiva_cuenta: string;
  tipo_membresia: TipoMembresia;
  categoria_membresia: CategoriaMembresia;
  sector_economico: string;
  ciudad: string;
  departamento?: string | null;
  tamano_empresa?: string | null;
  fecha_afiliacion?: string | null; // YYYY-MM-DD
  fecha_expiracion?: string | null; // YYYY-MM-DD
  estado_membresia?: EstadoMembresia;
  es_afiliado_activo?: SiNo;
  dias_para_vencimiento?: number | null;
  tramo_vencimiento?: TramoVencimiento;
}

export interface AfiliadoRecord {
  id_registro: string;
  id_empresa: string;
  ejecutiva_cuenta: string;
  tipo_membresia: string | null;
  categoria_membresia: string | null;
  sector_economico?: string | null;
  departamento?: string | null;
  ciudad?: string | null;
  tamano_empresa?: string | null;
  estado_membresia: string | null;
  es_afiliado_activo?: string | null;
  fecha_afiliacion: string | null;
  fecha_expiracion: string | null;
  dias_para_vencimiento?: number | null;
  tramo_vencimiento: string;
}

export interface CrearAfiliadoResponse {
  ok: boolean;
  afiliado: AfiliadoRecord;
}

export interface ListarAfiliadosResponse {
  ok?: boolean;
  total: number;
  afiliados: AfiliadoRecord[];
}
export interface AsistenciaCreatePayload {
  nombre_evento: string;
  linea_oferta_2027: "Anticipar" | "Evento grande" | "Foro" | "Pares";
  experiencia_detalle: string;
  modalidad: "Presencial" | "Virtual" | "Híbrido";
  es_afiliado: "Sí, es afiliado" | "No afiliado (Lead)";
  id_empresa: string;
  id_persona?: string | null;
  nombre_asistente: string;
  correo_asistente: string;
  nivel_cargo: string;
  costo: "Sin costo" | "Con costo";
  autorizacion_datos: boolean;
}

export interface CrearAsistenciaResponse {
  ok: boolean;
  asistencia: {
    id: number;
    nombre_evento: string;
    linea_oferta_2027: string;
    id_empresa: string;
    es_afiliado_db: boolean;
  };
}

export interface EncuestaCreatePayload {
  nombre_evento: string;
  correo_participante: string;
  id_empresa?: string | null;
  ciudad?: string | null;
  es_afiliado: "Sí, soy afiliado" | "No soy afiliado";
  interes_afiliarse:
    | "Sí, me interesa"
    | "Tal vez más adelante"
    | "No aplica (ya soy afiliado)";
  modalidad_participacion: "Presencial" | "Virtual";
  nps_score: number;
  calificacion_expositor: number;
  calificacion_contenido: number;
  tema_proximo: string;
  comentario_mejora?: string | null;
}

export interface CrearEncuestaResponse {
  ok: boolean;
  encuesta: {
    id_respuesta: string;
    puntaje_nps: number;
    categoria_nps: string;
    calificacion_general: number;
    es_afiliado_db: boolean;
  };
}