import { BASE_URL, fetchConAuth } from "./apiConfig";

/** Aviso de cualquier módulo del sistema (tabla notificaciones de backend-login). */
export interface Notificacion {
  id: number;
  modulo: string;
  titulo: string;
  mensaje: string;
  /** Ruta del panel a la que lleva (/dashboard/...). */
  enlace: string | null;
  leida_at: string | null;
  creado_at: string;
}

const URL = `${BASE_URL}/notificaciones`;

export const listarNotificaciones = () =>
  fetchConAuth<{ no_leidas: number; items: Notificacion[] }>(URL);

export const marcarNotificacionLeida = (id: number) =>
  fetchConAuth<{ ok: boolean }>(`${URL}/${id}/leida`, { method: "PATCH" });

export const marcarTodasLeidas = () => fetchConAuth<{ ok: boolean }>(`${URL}/leidas`, { method: "PATCH" });
