"use client";

import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  CalendarClock,
  CalendarPlus,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Lightbulb,
  Map as MapIcon,
  PackageX,
  Sprout,
  Trees,
  UserPlus,
} from "lucide-react";
import { agro, Alerta, Panel } from "@/services/agronomia";
import {
  diaSemana,
  DIAS_CORTOS,
  diferenciaDias,
  edadTexto,
  etapaCultivo,
  fechaCorta,
  fechaRelativa,
  hoy,
} from "@/lib/fechas";
import { Cargando, ErrorCarga, PuntoColor, claseBoton, useCarga } from "./ui";

const CALENDARIO = "/dashboard/agronomia/calendario";

/** Ícono y acción sugerida de cada tipo de alerta. */
function accionAlerta(a: Alerta, permisos: Set<string>) {
  const calendario = permisos.has("AGRO_ACTIVIDADES");
  switch (a.tipo) {
    case "TAREA_VENCIDA":
      return {
        icono: <Clock size={16} />,
        texto: "Revisar",
        href: calendario ? `${CALENDARIO}?fecha=${a.fecha}` : null,
      };
    case "SIN_ASIGNAR":
      return {
        icono: <UserPlus size={16} />,
        texto: "Asignar",
        href: calendario ? `${CALENDARIO}?fecha=${a.fecha}&actividad=${a.referencia_id}` : null,
      };
    case "STOCK_BAJO":
    case "STOCK_INSUFICIENTE":
      return {
        icono: <PackageX size={16} />,
        texto: "Ver insumos",
        href: permisos.has("AGRO_INSUMOS") ? "/dashboard/agronomia/insumos" : null,
      };
    case "LOTE_SIN_ACTIVIDAD":
      return {
        icono: <Trees size={16} />,
        texto: "Planificar",
        href: calendario ? `${CALENDARIO}?nueva=1&lote=${a.lote_id}` : null,
      };
    case "RECOMENDACION":
      return {
        icono: <Lightbulb size={16} />,
        texto: "Ver sugerencia",
        href: calendario ? `${CALENDARIO}?fecha=${hoy()}` : null,
      };
  }
}

function Indicador({
  titulo,
  valor,
  detalle,
  tono,
  icono,
  progreso,
}: {
  titulo: string;
  valor: string | number;
  detalle: string;
  tono: "normal" | "alerta" | "peligro" | "bien";
  icono: React.ReactNode;
  progreso?: number;
}) {
  const tonos = {
    normal: "bg-primary/10 text-primary",
    bien: "bg-success/15 text-primary",
    alerta: "bg-warning/15 text-warning-foreground dark:text-warning",
    peligro: "bg-destructive/10 text-destructive",
  };
  return (
    <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <p className="text-xs font-bold text-muted-foreground">{titulo}</p>
        <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${tonos[tono]}`}>
          {icono}
        </span>
      </div>
      <p className="mt-2 text-3xl font-black tracking-tight text-foreground tabular-nums">{valor}</p>
      {progreso !== undefined && (
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted">
          <div
            className="h-full rounded-full bg-primary transition-[width] duration-700"
            style={{ width: `${progreso}%` }}
          />
        </div>
      )}
      <p className="mt-1.5 text-xs text-muted-foreground">{detalle}</p>
    </div>
  );
}

/** Semáforo de un lote: rojo con vencidas, ámbar si lleva 15 días sin actividad. */
function semaforo(l: Panel["lotes"][number]) {
  if (l.vencidas > 0)
    return { color: "bg-destructive", texto: `${l.vencidas} vencida${l.vencidas > 1 ? "s" : ""}` };
  if (!l.ultima_actividad || diferenciaDias(l.ultima_actividad, hoy()) > 15)
    return { color: "bg-warning", texto: "Sin actividad reciente" };
  return { color: "bg-success", texto: "Al día" };
}

export function PanelDecisiones({ permisos }: { permisos: Set<string> }) {
  const { datos, error, cargando, recargar } = useCarga(agro.panel);

  if (cargando && !datos) return <Cargando texto="Preparando el panel…" />;
  if (error || !datos)
    return <ErrorCarga mensaje={error ?? "No se pudo cargar el panel"} onReintentar={recargar} />;

  const { indicadores: ind, alertas, agenda, lotes, semana } = datos;
  const cumplimiento = ind.programadas_mes
    ? Math.round((ind.finalizadas_mes / ind.programadas_mes) * 100)
    : null;
  const maxSemana = Math.max(1, ...semana.map((d) => d.actividades));
  const altas = alertas.filter((a) => a.nivel === "ALTA").length;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
        <Indicador
          titulo="Tareas para hoy"
          valor={ind.tareas_hoy}
          detalle={
            ind.sin_asignar
              ? `${ind.sin_asignar} actividad(es) sin asignar esta semana`
              : "Todas las actividades tienen responsables"
          }
          tono="normal"
          icono={<ClipboardCheck size={18} />}
        />
        <Indicador
          titulo="Tareas vencidas"
          valor={ind.tareas_vencidas}
          detalle={ind.tareas_vencidas ? "Pendientes de días anteriores" : "Nada atrasado"}
          tono={ind.tareas_vencidas ? "peligro" : "bien"}
          icono={<AlertTriangle size={18} />}
        />
        <Indicador
          titulo="Cumplimiento del mes"
          valor={cumplimiento === null ? "—" : `${cumplimiento}%`}
          detalle={`${ind.finalizadas_mes} de ${ind.programadas_mes} tareas terminadas a tiempo`}
          tono={
            cumplimiento === null || cumplimiento >= 80 ? "bien" : cumplimiento >= 50 ? "alerta" : "peligro"
          }
          icono={<CheckCircle2 size={18} />}
          progreso={cumplimiento ?? 0}
        />
        <Indicador
          titulo="Insumos en alerta"
          valor={ind.insumos_bajo_minimo}
          detalle={ind.insumos_bajo_minimo ? "Por debajo del stock mínimo" : "Stock suficiente"}
          tono={ind.insumos_bajo_minimo ? "alerta" : "bien"}
          icono={<PackageX size={18} />}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Alertas: lo que requiere una decisión */}
        <section className="min-w-0 rounded-2xl border border-border bg-card shadow-sm lg:col-span-2">
          <header className="flex items-center justify-between gap-3 border-b border-border px-5 py-4">
            <div>
              <h2 className="font-black text-foreground">Requiere atención</h2>
              <p className="text-xs text-muted-foreground">
                {alertas.length
                  ? `${alertas.length} alertas · ${altas} de prioridad alta`
                  : "Sin alertas por ahora"}
              </p>
            </div>
            {permisos.has("AGRO_ACTIVIDADES") && (
              <Link href={`${CALENDARIO}?nueva=1`} className={claseBoton}>
                <CalendarPlus size={16} /> <span className="hidden sm:inline">Planificar actividad</span>
              </Link>
            )}
          </header>
          {alertas.length === 0 ? (
            <div className="flex flex-col items-center gap-2 px-6 py-14 text-center">
              <CheckCircle2 className="text-primary" size={28} />
              <p className="text-sm font-bold text-foreground">Todo en orden</p>
              <p className="text-xs text-muted-foreground">
                No hay tareas vencidas, faltantes de insumos ni lotes descuidados.
              </p>
            </div>
          ) : (
            <ul className="custom-scrollbar max-h-[420px] divide-y divide-border overflow-y-auto">
              {alertas.map((a, i) => {
                const accion = accionAlerta(a, permisos);
                return (
                  <li key={`${a.tipo}-${a.referencia_id}-${i}`} className="flex items-center gap-3 px-5 py-3">
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                        a.nivel === "ALTA"
                          ? "bg-destructive/10 text-destructive"
                          : "bg-warning/15 text-warning-foreground dark:text-warning"
                      }`}
                    >
                      {accion.icono}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-bold text-foreground">{a.titulo}</p>
                      <p className="truncate text-xs text-muted-foreground">{a.detalle}</p>
                    </div>
                    {accion.href && (
                      <Link
                        href={accion.href}
                        className="shrink-0 rounded-lg px-2.5 py-1.5 text-xs font-bold text-primary transition-colors hover:bg-primary/10"
                      >
                        {accion.texto}
                      </Link>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        {/* Agenda y carga de la semana */}
        <div className="min-w-0 space-y-6">
          <section className="rounded-2xl border border-border bg-card shadow-sm">
            <header className="flex items-center gap-2 border-b border-border px-5 py-4">
              <CalendarClock size={18} className="text-primary" />
              <h2 className="font-black text-foreground">Hoy y mañana</h2>
            </header>
            {agenda.length === 0 ? (
              <p className="px-5 py-8 text-center text-xs text-muted-foreground">
                No hay actividades programadas.
              </p>
            ) : (
              <ul className="custom-scrollbar max-h-72 divide-y divide-border overflow-y-auto">
                {agenda.map((e) => (
                  <li key={e.id}>
                    <Link
                      href={
                        permisos.has("AGRO_ACTIVIDADES")
                          ? `${CALENDARIO}?fecha=${e.fecha}&actividad=${e.id}`
                          : "#"
                      }
                      className="flex items-center gap-3 px-5 py-3 transition-colors hover:bg-muted/50"
                    >
                      <span className="w-14 shrink-0 text-xs font-bold text-muted-foreground">
                        {fechaRelativa(e.fecha < hoy() ? hoy() : e.fecha)}
                        <br />
                        <span className="font-semibold">{e.hora_inicio ?? "Todo el día"}</span>
                      </span>
                      <PuntoColor color={e.color} />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-bold text-foreground">{e.titulo}</p>
                        <p className="truncate text-xs text-muted-foreground">
                          {e.lote} ·{" "}
                          {e.asignados ? `${e.finalizadas}/${e.asignados} terminadas` : "sin asignar"}
                        </p>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="rounded-2xl border border-border bg-card p-5 shadow-sm">
            <h2 className="font-black text-foreground">Carga de la semana</h2>
            <p className="text-xs text-muted-foreground">Actividades planificadas por día</p>
            <div className="mt-4 flex h-28 items-end gap-2">
              {semana.map((d) => (
                <div key={d.fecha} className="flex flex-1 flex-col items-center gap-1.5">
                  <span className="text-[11px] font-bold text-foreground tabular-nums">
                    {d.actividades || ""}
                  </span>
                  <div
                    className={`w-full rounded-md transition-[height] duration-700 ${d.fecha === hoy() ? "bg-primary" : "bg-primary/30"}`}
                    style={{ height: `${Math.max(4, (d.actividades / maxSemana) * 72)}px` }}
                    title={`${fechaCorta(d.fecha)}: ${d.actividades} actividad(es)`}
                  />
                  <span className="text-[10px] font-semibold text-muted-foreground uppercase">
                    {DIAS_CORTOS[diaSemana(d.fecha)]}
                  </span>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>

      {/* Lotes */}
      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-black text-foreground">Estado de los lotes</h2>
          {permisos.has("AGRO_LOTES") && (
            <Link
              href="/dashboard/agronomia/lotes"
              className="flex items-center gap-1 text-xs font-bold text-primary hover:underline"
            >
              Ver lotes <ArrowRight size={14} />
            </Link>
          )}
        </div>
        {lotes.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-border px-5 py-8 text-center text-xs text-muted-foreground">
            Aún no hay lotes activos.
          </p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {lotes.map((l) => {
              const s = semaforo(l);
              return (
                <div key={l.id} className="rounded-2xl border border-border bg-card p-4 shadow-sm">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-2">
                      {l.etapa === "PLANTADO" ? (
                        <Sprout size={16} className="shrink-0 text-primary" />
                      ) : (
                        <MapIcon size={16} className="shrink-0 text-muted-foreground" />
                      )}
                      <p className="truncate text-sm font-bold text-foreground">{l.nombre_lote}</p>
                    </div>
                    <span className="flex shrink-0 items-center gap-1.5 text-[11px] font-semibold text-muted-foreground">
                      <span className={`h-2 w-2 rounded-full ${s.color}`} /> {s.texto}
                    </span>
                  </div>
                  <p className="mt-2 text-xs text-muted-foreground">
                    {etapaCultivo(l.etapa, l.edad_meses)}
                    {l.etapa === "PLANTADO" && ` · ${edadTexto(l.edad_meses)}`}
                  </p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {l.cantidad_arboles ? `${l.cantidad_arboles} árboles · ` : ""}
                    {l.proximas} próxima(s) esta semana
                  </p>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
