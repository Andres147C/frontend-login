"use client";

import { useSyncExternalStore } from "react";
import { usePermisos } from "@/components/modulo-en-construccion";
import { PanelDecisiones } from "@/components/agro/panel-decisiones";
import { MisTareas } from "@/components/agro/mis-tareas";
import { fechaLarga, hoy } from "@/lib/fechas";

/**
 * Inicio del sistema. Quien tiene el panel de decisiones (docentes y
 * administradores) ve alertas, indicadores, agenda y el estado de los lotes;
 * el estudiante ve sus tareas.
 */
export default function DashboardHome() {
  // Nombre guardado al iniciar sesión (en el servidor aún no se conoce).
  const nombre = useSyncExternalStore(
    () => () => {},
    () => localStorage.getItem("user_nombre") ?? "",
    () => "",
  );
  const permisos = usePermisos();

  const conPanel = permisos?.has("AGRO_DASHBOARD");
  const fecha = fechaLarga(hoy());

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-bold text-muted-foreground first-letter:uppercase">{fecha}</p>
        <h1 className="text-2xl font-black tracking-tight text-foreground">Hola, {nombre || "bienvenido"}</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {conPanel
            ? "Esto es lo que necesita tu atención en el cultivo."
            : "Este es el resumen de tus actividades."}
        </p>
      </div>

      {permisos && (conPanel ? <PanelDecisiones permisos={permisos} /> : <MisTareas />)}
    </div>
  );
}
