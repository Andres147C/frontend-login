import { fetchConAuth, BASE_URL } from "./apiConfig";
import { LoginResponse, PerfilSesion, UserData, UsuarioAuth } from "../types/auth";
import { Role } from "../types/roles";
import { ApiError } from "../utils/apiError";

const AUTH_URL = `${BASE_URL}/auth`;

/** Guarda el perfil (datos, rol, carrera y permisos) para pintar la UI. */
function guardarPerfil(usuario: UsuarioAuth) {
  localStorage.setItem("user_id", String(usuario.id));
  localStorage.setItem("user_cedula", usuario.cedula);
  localStorage.setItem("user_nombre", usuario.nombres);
  localStorage.setItem("user_apellidos", usuario.apellidos);
  localStorage.setItem("user_correo", usuario.correo);
  localStorage.setItem("user_rol", usuario.rol);
  localStorage.setItem("user_carrera", JSON.stringify(usuario.carrera ?? null));
  localStorage.setItem("user_permisos", JSON.stringify(usuario.permisos_detalle ?? []));
  // Avisa a las pantallas abiertas (ej. páginas de módulo) que el perfil cambió.
  window.dispatchEvent(new Event(EVENTO_PERFIL));
}

/** Evento que se emite cada vez que se guarda un perfil actualizado. */
export const EVENTO_PERFIL = "guanabana:perfil";

function leerJson<T>(clave: string, porDefecto: T): T {
  try {
    const valor = localStorage.getItem(clave);
    return valor ? (JSON.parse(valor) as T) : porDefecto;
  } catch {
    return porDefecto;
  }
}

/** Perfil guardado localmente (se refresca con validarSesion). */
export function leerUserData(): UserData {
  return {
    nombre: localStorage.getItem("user_nombre") ?? "Usuario",
    apellidos: localStorage.getItem("user_apellidos") ?? "",
    rol: localStorage.getItem("user_rol") ?? Role.ESTUDIANTE,
    cedula: localStorage.getItem("user_cedula") ?? "",
    correo: localStorage.getItem("user_correo") ?? "",
    carrera: leerJson("user_carrera", null),
    permisos: leerJson("user_permisos", []),
  };
}

/** Guarda la sesión en localStorage (UI) y en cookie (middleware de rutas). */
function persistirSesion(data: LoginResponse) {
  localStorage.setItem("token", data.access_token);
  guardarPerfil(data.usuario);

  document.cookie = `token=${data.access_token}; path=/; samesite=lax; max-age=86400`;
}

export const loginUsuario = async (ruc: string, password: string): Promise<LoginResponse> => {
  let response: Response;
  try {
    response = await fetch(`${AUTH_URL}/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ruc, password }),
    });
  } catch {
    throw new ApiError("Servidor no disponible. Revisa tu conexión.", "NETWORK_ERROR", 0);
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const mensaje = data.message || "No se pudo iniciar sesión";
    throw new ApiError(Array.isArray(mensaje) ? mensaje[0] : mensaje, "AUTH_ERROR", response.status);
  }

  const res = data as LoginResponse;
  if (res.access_token) persistirSesion(res);

  return res;
};

export const logoutUsuario = async () => {
  try {
    const token = localStorage.getItem("token");
    if (token) {
      await fetch(`${AUTH_URL}/logout`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });
    }
  } catch {
    // Continua con la limpieza local aunque falle la llamada al backend
  } finally {
    document.cookie = "token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
    localStorage.clear();
    if (typeof window !== "undefined") window.location.href = "/";
  }
};

/**
 * Confirma contra el backend (/auth/me) que el token guardado sigue siendo
 * válido y refresca perfil, carrera y permisos (un docente pudo haber
 * delegado o quitado alguno).
 */
export const validarSesion = async (): Promise<UserData> => {
  const perfil = await fetchConAuth<PerfilSesion>(`${AUTH_URL}/me`);
  guardarPerfil(perfil);
  return leerUserData();
};

export const solicitarRecuperacion = async (correo: string): Promise<boolean> => {
  const response = await fetch(`${AUTH_URL}/recuperar`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ correo }),
  });
  return response.ok;
};

export const validarToken = async (token: string): Promise<boolean> => {
  try {
    const response = await fetch(`${AUTH_URL}/verificar-token/${token}`);
    return response.ok;
  } catch {
    return false;
  }
};

export const resetearPassword = async (token: string, nuevaClave: string): Promise<boolean> => {
  try {
    const response = await fetch(`${AUTH_URL}/reset-password`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token, newPassword: nuevaClave }),
    });
    return response.ok;
  } catch {
    return false;
  }
};

export const cambiarClave = async (nuevaClave: string) => {
  return fetchConAuth(`${AUTH_URL}/cambiar-clave`, {
    method: "POST",
    body: JSON.stringify({ nuevaClave }),
  });
};
