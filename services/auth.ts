import { fetchConAuth, BASE_URL, limpiarSesionLocal } from "./apiConfig";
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
  localStorage.setItem("user_debe_cambiar_clave", String(!!usuario.debe_cambiar_clave));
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

/** true si el usuario todavía tiene la contraseña temporal. */
export const debeCambiarClave = () => localStorage.getItem("user_debe_cambiar_clave") === "true";

/** Guarda la sesión en localStorage (UI) y en cookie (middleware de rutas). */
function persistirSesion(data: LoginResponse) {
  localStorage.setItem("token", data.access_token);
  guardarPerfil({ ...data.usuario, debe_cambiar_clave: data.debe_cambiar_clave });

  // La cookie dura lo mismo que el token (JWT_EXPIRES_IN del backend) y solo
  // viaja por HTTPS cuando el sitio se sirve con HTTPS.
  const maxAge = data.expires_in && data.expires_in > 0 ? data.expires_in : 86400;
  const secure = window.location.protocol === "https:" ? "; secure" : "";
  document.cookie = `token=${data.access_token}; path=/; samesite=lax; max-age=${maxAge}${secure}`;
}

export const loginUsuario = async (correo: string, password: string): Promise<LoginResponse> => {
  let response: Response;
  try {
    response = await fetch(`${AUTH_URL}/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ correo: correo.trim().toLowerCase(), password }),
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
    limpiarSesionLocal();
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

/** Resultado de una operación pública (sin sesión) con el mensaje del backend. */
export interface Resultado {
  ok: boolean;
  mensaje?: string;
}

/** POST público: devuelve ok y, si falla, el mensaje del backend (o de red). */
async function postPublico(ruta: string, body: unknown): Promise<Resultado> {
  try {
    const response = await fetch(`${AUTH_URL}${ruta}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (response.ok) return { ok: true };
    const data = await response.json().catch(() => ({}));
    const mensaje = data.message;
    return { ok: false, mensaje: Array.isArray(mensaje) ? mensaje[0] : mensaje };
  } catch {
    return { ok: false, mensaje: "No se pudo conectar con el servidor. Revisa tu conexión." };
  }
}

export const solicitarRecuperacion = (correo: string) => postPublico("/recuperar", { correo });

export const validarToken = async (token: string): Promise<boolean> => {
  try {
    const response = await fetch(`${AUTH_URL}/verificar-token/${encodeURIComponent(token)}`);
    return response.ok;
  } catch {
    return false;
  }
};

export const resetearPassword = (token: string, nuevaClave: string) =>
  postPublico("/reset-password", { token, newPassword: nuevaClave });

/** Respuesta de POST /auth/verificacion/enviar. */
export interface EnvioCodigo {
  /** true si el correo ya estaba verificado (no se envió nada). */
  verificado: boolean;
  correo: string;
  expira_en?: string;
}

/** Primer ingreso: envía un código de 6 dígitos al correo del usuario. */
export const enviarCodigoVerificacion = () =>
  fetchConAuth<EnvioCodigo>(`${AUTH_URL}/verificacion/enviar`, { method: "POST" });

/**
 * Cambia la contraseña de la sesión actual; el backend cierra las demás
 * sesiones. En el primer ingreso exige además el código enviado al correo.
 */
export const cambiarClave = async (claveActual: string, nuevaClave: string, codigo?: string) => {
  await fetchConAuth(`${AUTH_URL}/cambiar-clave`, {
    method: "POST",
    body: JSON.stringify({ claveActual, nuevaClave, ...(codigo ? { codigo } : {}) }),
  });
  localStorage.setItem("user_debe_cambiar_clave", "false");
};
