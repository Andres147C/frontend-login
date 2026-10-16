import { fetchConAuth } from "./apiConfig";

/** API del módulo de gestión agronómica (backend-estudiantes). */
export const AGRO_URL = `${(process.env.NEXT_PUBLIC_ESTUDIANTES_API_URL ?? "http://localhost:3003").replace(/\/+$/, "")}/agronomia`;

const api = <T>(ruta: string, metodo = "GET", cuerpo?: unknown) =>
  fetchConAuth<T>(`${AGRO_URL}${ruta}`, {
    method: metodo,
    body: cuerpo === undefined ? undefined : JSON.stringify(cuerpo),
  });

// ------------------------------------------------------------------ tipos

export type Etapa = "PREPARACION_TERRENO" | "PLANTADO";
export type Prioridad = "ALTA" | "MEDIA" | "BAJA";
export type EstadoTarea = "PENDIENTE" | "EN_PROCESO" | "FINALIZADA" | "CANCELADA";
export type CategoriaInsumo =
  | "FERTILIZANTE"
  | "ABONO"
  | "PLAGUICIDA"
  | "AGUA"
  | "SEMILLA"
  | "HERRAMIENTA"
  | "OTRO";

export interface TipoActividad {
  id: number;
  nombre: string;
  descripcion: string | null;
  color: string | null;
  consume_insumos: boolean;
}

export interface LoteResumen {
  id: number;
  codigo_lote: string;
  nombre_lote: string;
  etapa: Etapa;
  edad_meses: number | null;
  cantidad_arboles: number | null;
}

export interface Lote extends LoteResumen {
  ubicacion: string | null;
  area_hectareas: number | null;
  estado: "ACTIVO" | "INACTIVO";
  fecha_siembra: string | null;
  fecha_siembra_estimada: boolean;
  fecha_inicio_registro: string;
  variedad: string | null;
  plantas_registradas: number;
  ultima_actividad: string | null;
  tareas_pendientes: number;
  tareas_vencidas: number;
}

export interface Insumo {
  id: number;
  nombre: string;
  categoria: CategoriaInsumo;
  unidad: string;
  stock_actual: number;
  stock_minimo: number;
  estado: "ACTIVO" | "INACTIVO";
  comprometido_7_dias: number;
  usado_mes: number;
}

export interface CursoResumen {
  id: number;
  nombre: string;
  periodo: string;
  paralelo: string | null;
  estudiantes: number;
}

export interface Curso extends CursoResumen {
  carrera_id: number;
  carrera: string;
  semestre: number | null;
  docente_id: number;
  docente: string;
  activo: boolean;
}

export interface Estudiante {
  id: number;
  cedula: string;
  nombres: string;
  apellidos: string;
  correo: string;
  carrera?: string | null;
}

export interface Catalogos {
  tipos: TipoActividad[];
  lotes: LoteResumen[];
  insumos: Pick<Insumo, "id" | "nombre" | "categoria" | "unidad" | "stock_actual">[];
  cursos: CursoResumen[];
}

export interface Asignado {
  tarea_id: number;
  usuario_id: number;
  nombre: string;
  estado: EstadoTarea;
}

export interface Planificacion {
  id: number;
  titulo: string;
  tipo_tarea_id: number;
  tipo: string;
  color: string | null;
  consume_insumos: boolean;
  lote_id: number;
  lote: string;
  planta_id: number | null;
  planta: string | null;
  curso_id: number | null;
  curso: string | null;
  fecha: string;
  fecha_fin: string | null;
  hora_inicio: string | null;
  hora_fin: string | null;
  serie_id: string | null;
  recomendacion_id: number | null;
  recomendacion: string | null;
  observacion: string | null;
  creado_por: string | null;
  insumos: { insumo_id: number; nombre: string; unidad: string; cantidad: number; stock: number }[];
  asignados: Asignado[];
}

export interface Sugerencia {
  lote_id: number;
  lote: string;
  recomendacion_id: number;
  titulo: string;
  descripcion: string;
  tipo_tarea_id: number;
  tipo: string;
  color: string | null;
  prioridad: Prioridad;
  frecuencia_dias: number | null;
  edad_meses: number | null;
  fuente: string | null;
  fecha: string;
}

export interface Recomendacion {
  id: number;
  titulo: string;
  descripcion: string;
  tipo_tarea_id: number;
  tipo: string;
  color: string | null;
  etapa_lote: Etapa;
  edad_min_meses: number;
  edad_max_meses: number | null;
  mes_inicio: number;
  mes_fin: number;
  frecuencia_dias: number | null;
  prioridad: Prioridad;
  fuente: string | null;
  activo: boolean;
}

export interface Alerta {
  tipo:
    | "TAREA_VENCIDA"
    | "STOCK_BAJO"
    | "STOCK_INSUFICIENTE"
    | "SIN_ASIGNAR"
    | "LOTE_SIN_ACTIVIDAD"
    | "RECOMENDACION";
  nivel: "ALTA" | "MEDIA";
  titulo: string;
  detalle: string;
  referencia_id: number;
  lote_id: number | null;
  fecha: string | null;
}

export interface Panel {
  indicadores: {
    tareas_hoy: number;
    tareas_vencidas: number;
    finalizadas_mes: number;
    programadas_mes: number;
    insumos_bajo_minimo: number;
    sin_asignar: number;
  };
  alertas: Alerta[];
  agenda: {
    id: number;
    titulo: string;
    fecha: string;
    hora_inicio: string | null;
    hora_fin: string | null;
    tipo: string;
    color: string | null;
    lote: string;
    asignados: number;
    finalizadas: number;
  }[];
  lotes: {
    id: number;
    nombre_lote: string;
    etapa: Etapa;
    edad_meses: number | null;
    cantidad_arboles: number | null;
    ultima_actividad: string | null;
    vencidas: number;
    proximas: number;
  }[];
  semana: { fecha: string; actividades: number }[];
}

export interface MiTarea {
  id: number;
  estado: EstadoTarea;
  fecha_inicio: string | null;
  fecha_fin: string | null;
  tipo: string;
  color: string | null;
  lote: string;
  titulo: string | null;
  hora_inicio: string | null;
  hora_fin: string | null;
  observacion: string | null;
  insumos: { insumo_id: number; nombre: string; unidad: string; planificado: number; usado: number | null }[];
}

export interface DetalleLote {
  lote: Lote;
  porTipo: { tipo: string; color: string | null; finalizadas: number; pendientes: number }[];
  insumos: { nombre: string; unidad: string; planificado: number; usado: number }[];
  historial: {
    id: number;
    tipo: string;
    color: string | null;
    estado: EstadoTarea;
    fecha_inicio: string | null;
    fecha_fin: string | null;
    responsable: string;
  }[];
  proximas: { id: number; titulo: string; fecha: string; tipo: string; color: string | null }[];
}

export interface MovimientoInsumo {
  id: number;
  tipo: "ENTRADA" | "SALIDA" | "AJUSTE";
  cantidad: number;
  observacion: string | null;
  fecha: string;
  usuario: string | null;
  tarea_id: number | null;
}

// ---------------------------------------------------------------- llamadas

export const agro = {
  panel: () => api<Panel>("/panel"),
  catalogos: () => api<Catalogos>("/catalogos"),
  estudiantes: (filtro: { busqueda?: string; carrera_id?: number; curso_id?: number }) => {
    const params = new URLSearchParams();
    Object.entries(filtro).forEach(([k, v]) => v !== undefined && v !== "" && params.set(k, String(v)));
    return api<Estudiante[]>(`/estudiantes?${params}`);
  },
  misTareas: () => api<MiTarea[]>("/mis-tareas"),
  estadoTarea: (id: number, estado: EstadoTarea) => api(`/tareas/${id}/estado`, "PATCH", { estado }),
  consumo: (id: number, insumo_id: number, cantidad_usada: number) =>
    api(`/tareas/${id}/insumos`, "POST", { insumo_id, cantidad_usada }),

  lotes: () => api<Lote[]>("/lotes"),
  lote: (id: number) => api<DetalleLote>(`/lotes/${id}`),
  plantas: (id: number) =>
    api<{ id: number; codigo_planta: string; estado_planta: string }[]>(`/lotes/${id}/plantas`),
  guardarLote: (datos: Record<string, unknown>, id?: number) =>
    api<Lote>(id ? `/lotes/${id}` : "/lotes", id ? "PUT" : "POST", datos),

  planificaciones: (desde: string, hasta: string) =>
    api<Planificacion[]>(`/planificaciones?desde=${desde}&hasta=${hasta}`),
  planificacion: (id: number) => api<Planificacion>(`/planificaciones/${id}`),
  sugerencias: (desde: string, hasta: string) =>
    api<Sugerencia[]>(`/planificaciones/sugerencias?desde=${desde}&hasta=${hasta}`),
  descartar: (s: Sugerencia, motivo?: string) =>
    api("/planificaciones/sugerencias/descartar", "POST", {
      lote_id: s.lote_id,
      recomendacion_id: s.recomendacion_id,
      fecha: s.fecha,
      motivo,
    }),
  crearPlanificacion: (datos: Record<string, unknown>) =>
    api<{ creadas: number; ids: number[]; planificacion: Planificacion }>("/planificaciones", "POST", datos),
  actualizarPlanificacion: (id: number, datos: Record<string, unknown>) =>
    api<Planificacion>(`/planificaciones/${id}`, "PUT", datos),
  asignar: (id: number, estudiantes: number[], curso_id?: number) =>
    api<Planificacion>(`/planificaciones/${id}/asignaciones`, "PUT", { estudiantes, curso_id }),
  cancelar: (id: number, serie: boolean) =>
    api<{ canceladas: number }>(`/planificaciones/${id}/cancelar?serie=${serie}`, "PATCH"),

  insumos: () => api<Insumo[]>("/insumos"),
  guardarInsumo: (datos: Record<string, unknown>, id?: number) =>
    api<Insumo>(id ? `/insumos/${id}` : "/insumos", id ? "PUT" : "POST", datos),
  movimiento: (id: number, datos: { tipo: "ENTRADA" | "AJUSTE"; cantidad: number; observacion?: string }) =>
    api<Insumo>(`/insumos/${id}/movimientos`, "POST", datos),
  movimientos: (id: number) => api<MovimientoInsumo[]>(`/insumos/${id}/movimientos`),

  cursos: () => api<Curso[]>("/cursos"),
  carreras: () => api<{ id: number; nombre: string }[]>("/cursos/carreras"),
  guardarCurso: (datos: Record<string, unknown>, id?: number) =>
    api<Curso>(id ? `/cursos/${id}` : "/cursos", id ? "PUT" : "POST", datos),
  inscritos: (id: number) => api<Estudiante[]>(`/cursos/${id}/estudiantes`),
  inscribir: (id: number, estudiantes: number[]) =>
    api<Estudiante[]>(`/cursos/${id}/estudiantes`, "PUT", { estudiantes }),

  recomendaciones: () => api<Recomendacion[]>("/recomendaciones"),
  guardarRecomendacion: (datos: Record<string, unknown>, id?: number) =>
    api<Recomendacion>(id ? `/recomendaciones/${id}` : "/recomendaciones", id ? "PUT" : "POST", datos),
};
