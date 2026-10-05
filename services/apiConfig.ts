import { ApiError } from "../utils/apiError";

/** Claves de localStorage que pertenecen a la sesión (el resto, ej. el tema, se conserva). */
const CLAVES_SESION = [
  "token",
  "user_id",
  "user_cedula",
  "user_nombre",
  "user_apellidos",
  "user_correo",
  "user_rol",
  "user_carrera",
  "user_permisos",
  "user_debe_cambiar_clave",
];

/** Borra la sesión local (localStorage + cookie) sin tocar otras preferencias. */
export function limpiarSesionLocal() {
  if (typeof window === "undefined") return;
  CLAVES_SESION.forEach((clave) => localStorage.removeItem(clave));
  document.cookie = "token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
}

export const BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001";

/**
 * Interceptor de peticiones autenticadas. Adjunta el token guardado,
 * normaliza los errores del backend y cierra la sesión ante un 401.
 */
export async function fetchConAuth<T>(
  url: string,
  options: RequestInit = {}
): Promise<T> {
  const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;

  let response: Response;
  try {
    response = await fetch(url, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...options.headers,
      },
    });
  } catch {
    throw new ApiError(
      "No se pudo conectar con el servidor. Revisa tu conexión.",
      "NETWORK_ERROR",
      0
    );
  }

  if (response.status === 401) {
    if (typeof window !== "undefined") {
      limpiarSesionLocal();
      window.location.href = "/";
    }
    throw new ApiError("Tu sesión ha expirado. Inicia sesión nuevamente.", "AUTH_ERROR", 401);
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const mensaje = data.message || "Ocurrió un error en el servidor";
    const tipo = response.status >= 500 ? "SERVER_ERROR" : "VALIDATION_ERROR";
    throw new ApiError(
      Array.isArray(mensaje) ? mensaje[0] : mensaje,
      tipo,
      response.status
    );
  }

  return data as T;
}
