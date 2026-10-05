export interface Carrera {
  id: number;
  codigo: string;
  nombre: string;
}

export interface PermisoDetalle {
  codigo: string;
  nombre: string;
  modulo: string;
}

export interface UsuarioAuth {
  id: number;
  cedula: string;
  nombres: string;
  apellidos: string;
  correo: string;
  telefono?: string;
  rol: string;
  carrera: Carrera | null;
  /** Permisos efectivos (rol + carrera + delegados). */
  permisos: string[];
  permisos_detalle: PermisoDetalle[];
  /** true mientras el usuario tenga la contraseña temporal. */
  debe_cambiar_clave?: boolean;
}

export interface LoginResponse {
  access_token: string;
  /** Segundos de vida del access_token. */
  expires_in?: number;
  debe_cambiar_clave?: boolean;
  usuario: UsuarioAuth;
}

/** Respuesta de GET /auth/me (perfil actualizado desde la base). */
export type PerfilSesion = UsuarioAuth & { sub: number; cliente: "web" | "movil" };

export interface UserData {
  nombre: string;
  apellidos: string;
  rol: string;
  cedula: string;
  correo: string;
  carrera: Carrera | null;
  permisos: PermisoDetalle[];
}
