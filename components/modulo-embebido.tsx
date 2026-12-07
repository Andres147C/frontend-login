"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { AlertCircle, Loader2 } from "lucide-react";
import { logoutUsuario } from "@/services/auth";

/**
 * Protocolo de mensajes entre el shell (frontend-login) y los módulos
 * incrustados (ej: frontend-estudiantes). El token NUNCA viaja en la URL:
 * se entrega por postMessage y solo al origen exacto del módulo.
 *
 *  módulo → shell   { type: "guanabana:listo" }            pide la sesión
 *  shell  → módulo  { type: "guanabana:sesion", token }    entrega el token
 *  shell  → módulo  { type: "guanabana:tema", tema }       sincroniza claro/oscuro
 *  módulo → shell   { type: "guanabana:sesion-expirada" }  el shell cierra sesión
 *  módulo → shell   { type: "guanabana:navegar", ruta }    ir a otra pantalla /dashboard/…
 */
const sinSuscripcion = () => () => {};

export function ModuloEmbebido({ src, titulo }: { src: string; titulo: string }) {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  // El iframe se crea recién después de hidratar, cuando ya está el listener
  // de mensajes. Si viniera en el HTML del servidor, un módulo rápido podía
  // mandar "guanabana:listo" antes de que el shell escuchara y el aviso se
  // perdía: el módulo quedaba cargando para siempre.
  const hidratado = useSyncExternalStore(
    sinSuscripcion,
    () => true,
    () => false
  );
  const [cargando, setCargando] = useState(true);
  const [sinRespuesta, setSinRespuesta] = useState(false);
  const { resolvedTheme } = useTheme();
  const router = useRouter();
  const origenModulo = new URL(src).origin;

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      // Solo se aceptan mensajes del iframe del módulo y de su origen exacto.
      if (event.origin !== origenModulo) return;
      if (event.source !== iframeRef.current?.contentWindow) return;

      const destino = iframeRef.current?.contentWindow;
      switch (event.data?.type) {
        case "guanabana:listo":
          destino?.postMessage(
            { type: "guanabana:sesion", token: localStorage.getItem("token") },
            origenModulo
          );
          destino?.postMessage({ type: "guanabana:tema", tema: resolvedTheme }, origenModulo);
          setCargando(false);
          setSinRespuesta(false);
          break;
        case "guanabana:sesion-expirada":
          logoutUsuario();
          break;
        case "guanabana:navegar":
          // Solo rutas internas del panel (nunca una URL externa).
          if (typeof event.data.ruta === "string" && event.data.ruta.startsWith("/dashboard")) {
            router.push(event.data.ruta);
          }
          break;
      }
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [origenModulo, resolvedTheme, router]);

  // Si el módulo no responde (servidor caído, URL mal configurada) se avisa
  // en vez de dejar el indicador de carga para siempre.
  useEffect(() => {
    if (!cargando) return;
    const timer = setTimeout(() => setSinRespuesta(true), 15000);
    return () => clearTimeout(timer);
  }, [cargando]);

  // Cambio de tema desde el sidebar principal → se replica en el módulo.
  useEffect(() => {
    iframeRef.current?.contentWindow?.postMessage(
      { type: "guanabana:tema", tema: resolvedTheme },
      origenModulo
    );
  }, [resolvedTheme, origenModulo]);

  return (
    // Alto = viewport menos la barra superior (4rem) y el padding del <main>,
    // recuperando el margen negativo: 100dvh - 4rem - 3rem + 1rem (y lo mismo en lg).
    <div className="relative -m-2 h-[calc(100dvh-6rem)] lg:-m-4">
      {cargando && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 px-4 text-center">
          {sinRespuesta ? (
            <>
              <AlertCircle className="text-destructive" size={28} />
              <p className="text-sm font-semibold text-foreground">
                No se pudo cargar el módulo {titulo}.
              </p>
              <p className="text-xs text-muted-foreground">
                El servidor del módulo no responde. Intenta recargar la página en un momento.
              </p>
            </>
          ) : (
            <Loader2 className="animate-spin text-primary" size={28} />
          )}
        </div>
      )}
      {hidratado && (
        <iframe
          ref={iframeRef}
          src={src}
          title={titulo}
          className={`h-full w-full border-0 bg-transparent transition-opacity duration-300 ${
            cargando ? "opacity-0" : "opacity-100"
          }`}
        />
      )}
    </div>
  );
}
