import type { NextConfig } from "next";

/**
 * Cabeceras de seguridad del panel principal.
 * - frame-ancestors 'none' / X-Frame-Options: nadie puede incrustar el login
 *   en otra página para engañar al usuario (clickjacking). El panel sí
 *   incrusta a los módulos; eso no lo limita esta regla.
 * - nosniff: el navegador no adivina tipos de archivo.
 * - Referrer-Policy: a otros sitios solo se envía el origen, nunca la ruta
 *   (por ejemplo, el enlace de recuperación de contraseña con su token).
 */
const SEGURIDAD = [
  { key: "Content-Security-Policy", value: "frame-ancestors 'none'; object-src 'none'; base-uri 'self'; form-action 'self'" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async headers() {
    return [{ source: "/:path*", headers: SEGURIDAD }];
  },
};

export default nextConfig;
