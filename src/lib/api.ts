import type {
  AsistenciaPorLineaItem,
  CarteraRiesgoResponse,
  CrearAfiliadoResponse,
  DashboardFiltros,
  ExperienciasEventosResponse,
  KpisResponse,
  ListarAfiliadosResponse,
  NpsPorNivelItem,
  SegmentoItem,
  AfiliadoCreatePayload,
  CrearAsistenciaResponse,
  EncuestaCreatePayload,
  CrearEncuestaResponse,
  AsistenciaCreatePayload,
} from "./types";

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000"
).replace(/\/+$/, "");

function buildQuery(
  filtros?: DashboardFiltros,
  extra?: Record<string, string | boolean | undefined>
): string {
  const params = new URLSearchParams();

  if (filtros?.ciudad && filtros.ciudad.trim() && filtros.ciudad !== "Todas") {
    params.set("ciudad", filtros.ciudad.trim());
  }
  if (filtros?.nivel && filtros.nivel.trim() && filtros.nivel !== "Todos") {
    params.set("nivel", filtros.nivel.trim());
  }
  if (filtros?.riesgo && filtros.riesgo.trim() && filtros.riesgo !== "Todos") {
    params.set("riesgo", filtros.riesgo.trim());
  }
  if (filtros?.ejecutiva && filtros.ejecutiva.trim() && filtros.ejecutiva !== "Todas") {
    params.set("ejecutiva", filtros.ejecutiva.trim());
  }

  if (extra) {
    for (const [key, val] of Object.entries(extra)) {
      if (val !== undefined && val !== "") {
        params.set(key, String(val));
      }
    }
  }

  const query = params.toString();
  return query ? `?${query}` : "";
}

async function parseErrorDetail(res: Response): Promise<string> {
  try {
    const data = await res.json();
    if (typeof data?.detail === "string") return data.detail;
    if (Array.isArray(data?.detail)) {
      return data.detail
        .map((err: { loc?: string[]; msg?: string }) =>
          `${err.loc?.join(".") ?? "campo"}: ${err.msg ?? "inválido"}`
        )
        .join(" | ");
    }
    return `Error HTTP ${res.status}`;
  } catch {
    return `Error HTTP ${res.status}`;
  }
}

async function apiGet<T>(
  path: string,
  filtros?: DashboardFiltros,
  extra?: Record<string, string | boolean | undefined>
): Promise<T> {
  const url = `${API_URL}${path}${buildQuery(filtros, extra)}`;
  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) {
    throw new Error(await parseErrorDetail(res));
  }
  return res.json() as Promise<T>;
}

// --- DASHBOARD ---

export function getKpis(filtros?: DashboardFiltros): Promise<KpisResponse> {
  return apiGet<KpisResponse>("/api/dashboard/kpis", filtros);
}

export async function getNpsPorNivel(
  filtros?: DashboardFiltros
): Promise<NpsPorNivelItem[]> {
  const res = await apiGet<{ data: NpsPorNivelItem[] }>(
    "/api/dashboard/nps-por-nivel",
    filtros
  );
  return res.data ?? [];
}

export async function getAsistenciaPorLinea(
  filtros?: DashboardFiltros,
  soloAfiliados = false
): Promise<AsistenciaPorLineaItem[]> {
  const res = await apiGet<{ data: AsistenciaPorLineaItem[] }>(
    "/api/dashboard/asistencia-por-linea",
    filtros,
    soloAfiliados ? { solo_afiliados: true } : undefined
  );
  return res.data ?? [];
}

export function getCarteraRiesgo(
  filtros?: DashboardFiltros
): Promise<CarteraRiesgoResponse> {
  return apiGet<CarteraRiesgoResponse>(
    "/api/dashboard/cartera-riesgo",
    filtros
  );
}

export function getExperienciasEventos(
  filtros?: DashboardFiltros
): Promise<ExperienciasEventosResponse> {
  return apiGet<ExperienciasEventosResponse>(
    "/api/dashboard/experiencias-eventos",
    filtros
  );
}

export async function getSegmentos(
  filtros?: DashboardFiltros
): Promise<SegmentoItem[]> {
  const res = await apiGet<{ data: SegmentoItem[] }>(
    "/api/dashboard/segmentos",
    filtros
  );
  return res.data ?? [];
}

export function getExportCsvUrl(
  filtros?: DashboardFiltros,
  segmento = "todos"
): string {
  return `${API_URL}/api/dashboard/export-csv${buildQuery(filtros, { segmento })}`;
}

// --- AFILIADOS (CAPTURA LIMPIA Y LISTADO) ---

export async function crearAfiliado(
  payload: AfiliadoCreatePayload
): Promise<CrearAfiliadoResponse> {
  const res = await fetch(`${API_URL}/api/afiliados`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    throw new Error(await parseErrorDetail(res));
  }

  return res.json() as Promise<CrearAfiliadoResponse>;
}

export async function listarAfiliados(params?: {
  ciudad?: string;
  tramo_vencimiento?: string;
  es_afiliado_activo?: string;
  limit?: number;
}): Promise<ListarAfiliadosResponse> {
  const qs = new URLSearchParams();
  if (params?.ciudad) qs.set("ciudad", params.ciudad);
  if (params?.tramo_vencimiento) qs.set("tramo_vencimiento", params.tramo_vencimiento);
  if (params?.es_afiliado_activo) qs.set("es_afiliado_activo", params.es_afiliado_activo);
  if (params?.limit) qs.set("limit", String(params.limit));

  const query = qs.toString() ? `?${qs.toString()}` : "";
  const res = await fetch(`${API_URL}/api/afiliados${query}`, {
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error(await parseErrorDetail(res));
  }

  return res.json() as Promise<ListarAfiliadosResponse>;
}


export async function registrarAsistencia(
  payload: AsistenciaCreatePayload
): Promise<CrearAsistenciaResponse> {
  const res = await fetch(`${API_URL}/api/afiliados/asistencias`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    throw new Error(await parseErrorDetail(res));
  }

  return res.json() as Promise<CrearAsistenciaResponse>;
}

export async function registrarEncuesta(
  payload: EncuestaCreatePayload
): Promise<CrearEncuestaResponse> {
  const res = await fetch(`${API_URL}/api/afiliados/encuestas`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    throw new Error(await parseErrorDetail(res));
  }

  return res.json() as Promise<CrearEncuestaResponse>;
}

export function getExportExcelUrl(filtros?: DashboardFiltros): string {
  return `${API_URL}/api/dashboard/export-excel${buildQuery(filtros)}`;
}