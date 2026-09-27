"use client";

import { useEffect, useRef, useState } from "react";
import { useTheme } from "next-themes";
import { Loader2 } from "lucide-react";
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
 */
export function ModuloEmbebido({ src, titulo }: { src: string; titulo: string }) {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [cargando, setCargando] = useState(true);
  const { resolvedTheme } = useTheme();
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
          break;
        case "guanabana:sesion-expirada":
          logoutUsuario();
          break;
      }
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [origenModulo, resolvedTheme]);

  // Cambio de tema desde el sidebar principal → se replica en el módulo.
  useEffect(() => {
    iframeRef.current?.contentWindow?.postMessage(
      { type: "guanabana:tema", tema: resolvedTheme },
      origenModulo
    );
  }, [resolvedTheme, origenModulo]);

  return (
    // Alto = viewport menos el padding del <main> (y el header móvil en < lg).
    <div className="relative -m-2 h-[calc(100dvh-7rem)] lg:-m-4 lg:h-[calc(100dvh-4rem)]">
      {cargando && (
        <div className="absolute inset-0 flex items-center justify-center">
          <Loader2 className="animate-spin text-primary" size={28} />
        </div>
      )}
      <iframe
        ref={iframeRef}
        src={src}
        title={titulo}
        className={`h-full w-full border-0 bg-transparent transition-opacity duration-300 ${
          cargando ? "opacity-0" : "opacity-100"
        }`}
      />
    </div>
  );
}
