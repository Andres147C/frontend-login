import { ApiError } from "../utils/apiError";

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
      localStorage.clear();
      document.cookie = "token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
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
