import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const API_URL = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001").replace(/\/+$/, "");

/**
 * Cache corto de tokens ya validados: así no se consulta backend-login en
 * cada navegación. Una sesión cerrada se nota en máximo 30 s (y de inmediato
 * en cualquier petición a las API, que validan siempre).
 */
const VALIDEZ_CACHE_MS = 30_000;
const validados = new Map<string, number>();

type Estado = "valida" | "invalida" | "desconocido";

/** Consulta a backend-login si el token sigue siendo una sesión válida. */
async function estadoSesion(token: string): Promise<Estado> {
  const hasta = validados.get(token);
  if (hasta && hasta > Date.now()) return "valida";
  try {
    const r = await fetch(`${API_URL}/auth/me`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
      signal: AbortSignal.timeout(4000),
    });
    if (r.status === 401) {
      validados.delete(token);
      return "invalida";
    }
    if (!r.ok) return "desconocido";
    if (validados.size > 5000) validados.clear();
    validados.set(token, Date.now() + VALIDEZ_CACHE_MS);
    return "valida";
  } catch {
    // backend-login caído: no se bloquea aquí; las API rechazarán la petición
    // si el token no sirve y el panel cerrará la sesión.
    return "desconocido";
  }
}

/** Vuelve al inicio de sesión borrando la cookie de una sesión que ya no sirve. */
function alLogin(request: NextRequest) {
  const r = NextResponse.redirect(new URL("/", request.url));
  r.cookies.delete("token");
  return r;
}

export default async function proxy(request: NextRequest) {
  const token = request.cookies.get("token")?.value;
  const { pathname } = request.nextUrl;

  if (pathname.startsWith("/dashboard")) {
    if (!token) return NextResponse.redirect(new URL("/", request.url));
    // Antes solo se miraba que la cookie existiera: con una inventada se abría el panel.
    if ((await estadoSesion(token)) === "invalida") return alLogin(request);
    return NextResponse.next();
  }

  if (pathname === "/" && token) {
    const estado = await estadoSesion(token);
    if (estado === "invalida") {
      const r = NextResponse.next();
      r.cookies.delete("token");
      return r;
    }
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|apple-icon.png|brand/).*)"],
};
