"use client";

import { ClipboardList, Smartphone } from "lucide-react";
import { agro } from "@/services/agronomia";
import { fechaRelativa, hoy } from "@/lib/fechas";
import { EstadoBadge, PuntoColor, useCarga } from "./ui";

/**
 * Resumen de las tareas del estudiante. Solo lectura: el registro de la
 * ejecución se hace en la app móvil (módulo de Producción).
 */
export function MisTareas() {
  const { datos, error, cargando } = useCarga(agro.misTareas);
  if (cargando || error || !datos) return null;

  const vencidas = datos.filter((t) => t.fecha_fin && t.fecha_fin < hoy() && t.estado !== "FINALIZADA");
  const proximas = datos.filter((t) => !vencidas.includes(t) && t.estado !== "FINALIZADA");

  return (
    <section className="rounded-2xl border border-border bg-card shadow-sm">
      <header className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-5 py-4">
        <div className="flex items-center gap-2">
          <ClipboardList size={18} className="text-primary" />
          <h2 className="font-black text-foreground">Mis tareas</h2>
        </div>
        <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <Smartphone size={14} /> Regístralas desde la app móvil
        </span>
      </header>
      {vencidas.length + proximas.length === 0 ? (
        <p className="px-5 py-10 text-center text-sm text-muted-foreground">No tienes tareas pendientes.</p>
      ) : (
        <ul className="divide-y divide-border">
          {[...vencidas, ...proximas].map((t) => (
            <li key={t.id} className="flex items-center gap-3 px-5 py-3">
              <PuntoColor color={t.color} />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold text-foreground">{t.titulo ?? t.tipo}</p>
                <p className="truncate text-xs text-muted-foreground">
                  {t.lote} · {t.fecha_inicio ? fechaRelativa(t.fecha_inicio) : "Sin fecha"}
                  {t.hora_inicio ? ` · ${t.hora_inicio}` : ""}
                  {t.insumos.length
                    ? ` · ${t.insumos.map((i) => `${i.planificado} ${i.unidad} de ${i.nombre}`).join(", ")}`
                    : ""}
                </p>
              </div>
              {vencidas.includes(t) ? (
                <span className="rounded-md bg-destructive/10 px-2 py-0.5 text-[11px] font-bold text-destructive">
                  Vencida
                </span>
              ) : (
                <EstadoBadge estado={t.estado} />
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
