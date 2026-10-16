"use client";

import { DragEvent, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { CalendarDays, ChevronLeft, ChevronRight, Lightbulb, Plus, Repeat, Users } from "lucide-react";
import { agro, Planificacion, Sugerencia } from "@/services/agronomia";
import {
  DIAS_CORTOS,
  MESES,
  diaDelMes,
  diaSemana,
  diferenciaDias,
  fechaCorta,
  fechaLarga,
  hoy,
  inicioMes,
  inicioSemana,
  sumarDias,
  sumarMeses,
} from "@/lib/fechas";
import { DetalleActividad, DetalleSugerencia } from "./detalle-actividad";
import { FormularioActividad, ValoresIniciales } from "./formulario-actividad";
import {
  Modal,
  PuntoColor,
  Cargando,
  ErrorCarga,
  claseBoton,
  claseControl,
  colorTipo,
  mensajeError,
  useAvisos,
  useCarga,
} from "./ui";
import { cn } from "@/lib/utils";

type Vista = "mes" | "semana" | "dia";

/** Horas visibles en las vistas de semana y día (jornada de campo). */
const HORA_INICIO = 5;
const HORA_FIN = 19;
const ALTO_HORA = 48;
const HORAS = Array.from({ length: HORA_FIN - HORA_INICIO }, (_, i) => HORA_INICIO + i);

const aMinutos = (h: string) => Number(h.slice(0, 2)) * 60 + Number(h.slice(3, 5));
const aHora = (min: number) =>
  `${String(Math.floor(min / 60)).padStart(2, "0")}:${String(min % 60).padStart(2, "0")}`;

/** ¿La actividad ocupa ese día? */
const ocupa = (p: Planificacion, dia: string) => p.fecha <= dia && (p.fecha_fin ?? p.fecha) >= dia;
const conHora = (p: Planificacion) => !!p.hora_inicio && (!p.fecha_fin || p.fecha_fin === p.fecha);

function rango(vista: Vista, fecha: string) {
  if (vista === "dia") return { desde: fecha, hasta: fecha };
  if (vista === "semana") {
    const desde = inicioSemana(fecha);
    return { desde, hasta: sumarDias(desde, 6) };
  }
  const desde = inicioSemana(inicioMes(fecha));
  return { desde, hasta: sumarDias(desde, 41) };
}

function tituloRango(vista: Vista, fecha: string) {
  if (vista === "dia") return fechaLarga(fecha);
  if (vista === "semana") {
    const { desde, hasta } = rango("semana", fecha);
    return `${fechaCorta(desde)} – ${fechaCorta(hasta, true)}`;
  }
  return `${MESES[Number(fecha.slice(5, 7)) - 1]} ${fecha.slice(0, 4)}`;
}

/** Bloque de una actividad dentro de la cuadrícula. */
function Evento({
  p,
  compacto,
  onAbrir,
  onArrastrar,
}: {
  p: Planificacion;
  compacto?: boolean;
  onAbrir: () => void;
  onArrastrar: (e: DragEvent) => void;
}) {
  const color = colorTipo(p.color);
  const sinAsignar = p.asignados.length === 0;
  return (
    <button
      type="button"
      draggable
      onDragStart={onArrastrar}
      onClick={(e) => {
        e.stopPropagation();
        onAbrir();
      }}
      title={`${p.titulo} · ${p.lote}${sinAsignar ? " · sin asignar" : ""}`}
      className="group/ev flex w-full min-w-0 items-center gap-1 overflow-hidden rounded-md border-l-[3px] px-1.5 py-0.5 text-left text-[11px] leading-tight font-semibold text-foreground transition-[filter] hover:brightness-95 dark:hover:brightness-125"
      style={{ borderLeftColor: color, backgroundColor: `color-mix(in oklab, ${color} 16%, var(--card))` }}
    >
      {!compacto && p.hora_inicio && (
        <span className="shrink-0 tabular-nums opacity-70">{p.hora_inicio}</span>
      )}
      <span className="truncate">{p.titulo}</span>
      {sinAsignar && (
        <Users size={11} className="ml-auto shrink-0 text-destructive" aria-label="sin asignar" />
      )}
      {p.serie_id && !sinAsignar && <Repeat size={10} className="ml-auto shrink-0 opacity-50" aria-hidden />}
    </button>
  );
}

/** Sugerencia: borde punteado y semitransparente. */
function EventoSugerido({ s, onAbrir }: { s: Sugerencia; onAbrir: () => void }) {
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        onAbrir();
      }}
      title={`Sugerencia: ${s.titulo} · ${s.lote}`}
      className="flex w-full min-w-0 items-center gap-1 overflow-hidden rounded-md border border-dashed px-1.5 py-0.5 text-left text-[11px] leading-tight font-semibold text-muted-foreground opacity-80 transition-opacity hover:opacity-100"
      style={{ borderColor: colorTipo(s.color) }}
    >
      <Lightbulb size={10} className="shrink-0" />
      <span className="truncate">{s.titulo}</span>
    </button>
  );
}

/** Una sugerencia se muestra tal cual; varias, en un solo renglón que abre la lista. */
function SugerenciasDelDia({
  lista,
  onAbrir,
  onVerTodas,
}: {
  lista: Sugerencia[];
  onAbrir: (s: Sugerencia) => void;
  onVerTodas: () => void;
}) {
  if (lista.length === 0) return null;
  if (lista.length === 1) return <EventoSugerido s={lista[0]} onAbrir={() => onAbrir(lista[0])} />;
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        onVerTodas();
      }}
      title={lista.map((s) => `${s.titulo} · ${s.lote}`).join("\n")}
      className="flex w-full min-w-0 items-center gap-1 overflow-hidden rounded-md border border-dashed border-muted-foreground/50 px-1.5 py-0.5 text-left text-[11px] leading-tight font-semibold text-muted-foreground transition-colors hover:border-primary hover:text-primary"
    >
      <Lightbulb size={10} className="shrink-0" />
      <span className="truncate">{lista.length} sugerencias</span>
    </button>
  );
}

export function Calendario() {
  // Enlaces desde el panel de inicio: ?fecha=…&actividad=… o ?nueva=1&lote=…
  const params = useSearchParams();
  const fechaUrl = /^\d{4}-\d{2}-\d{2}$/.test(params.get("fecha") ?? "") ? params.get("fecha")! : null;
  // En el teléfono la vista de mes es muy estrecha: se empieza por el día.
  const [vista, setVista] = useState<Vista>(() =>
    typeof window !== "undefined" && window.matchMedia("(max-width: 639px)").matches ? "dia" : "mes",
  );
  const [fecha, setFecha] = useState(fechaUrl ?? hoy());
  const [filtroLote, setFiltroLote] = useState<number | "">("");
  const [filtroTipo, setFiltroTipo] = useState<number | "">("");
  const [verSugerencias, setVerSugerencias] = useState(true);
  const [formulario, setFormulario] = useState<{ inicial: ValoresIniciales; editar?: Planificacion } | null>(
    () =>
      params.get("nueva")
        ? {
            inicial: {
              fecha: fechaUrl ?? hoy(),
              lote_id: params.get("lote") ? Number(params.get("lote")) : undefined,
            },
          }
        : null,
  );
  const [detalleId, setDetalleId] = useState<number | null>(
    params.get("actividad") ? Number(params.get("actividad")) : null,
  );
  const [sugerencia, setSugerencia] = useState<Sugerencia | null>(null);
  const [listaDia, setListaDia] = useState<string | null>(null);
  const { mostrar, nodo: avisos } = useAvisos();

  // Se limpia la URL para que al recargar no se vuelva a abrir el formulario.
  useEffect(() => {
    if (window.location.search) window.history.replaceState(null, "", window.location.pathname);
  }, []);

  const { desde, hasta } = rango(vista, fecha);
  const catalogos = useCarga(agro.catalogos);
  const datos = useCarga(
    () => Promise.all([agro.planificaciones(desde, hasta), agro.sugerencias(desde, hasta)]),
    [desde, hasta],
  );

  const [planificaciones, sugerencias] = datos.datos ?? [[], []];
  const filtrar = <T extends { lote_id: number; tipo_tarea_id: number }>(lista: T[]) =>
    lista.filter(
      (x) => (!filtroLote || x.lote_id === filtroLote) && (!filtroTipo || x.tipo_tarea_id === filtroTipo),
    );
  const visibles = filtrar(planificaciones);
  const sugeridas = verSugerencias ? filtrar(sugerencias) : [];
  const detalle = planificaciones.find((p) => p.id === detalleId) ?? null;

  // Si la actividad pedida por enlace es de otra fecha, se busca aparte.
  const [detalleSuelto, setDetalleSuelto] = useState<Planificacion | null>(null);
  const buscarSuelto = !!detalleId && !detalle && !datos.cargando && detalleSuelto?.id !== detalleId;
  useEffect(() => {
    if (!buscarSuelto || !detalleId) return;
    agro
      .planificacion(detalleId)
      .then(setDetalleSuelto)
      .catch(() => setDetalleId(null));
  }, [buscarSuelto, detalleId]);

  const alCambiar = (mensaje: string, tipo: "ok" | "error" = "ok") => {
    mostrar(mensaje, tipo);
    if (tipo === "ok") {
      setDetalleId(null);
      setDetalleSuelto(null);
      setSugerencia(null);
      datos.recargar();
      catalogos.recargar();
    }
  };

  const mover = (paso: number) => {
    if (vista === "mes") setFecha(sumarMeses(fecha, paso));
    else setFecha(sumarDias(fecha, paso * (vista === "semana" ? 7 : 1)));
  };

  const nueva = (inicial: ValoresIniciales = {}) =>
    setFormulario({
      inicial: { fecha: inicial.fecha ?? fecha, lote_id: filtroLote || undefined, ...inicial },
    });

  // ------------------------------------------------------------ arrastrar
  const alArrastrar = (p: Planificacion) => (e: DragEvent) => {
    e.dataTransfer.setData("text/plain", String(p.id));
    e.dataTransfer.effectAllowed = "move";
  };
  const permitirSoltar = (e: DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
  };
  const soltar = (dia: string, hora?: number) => async (e: DragEvent) => {
    e.preventDefault();
    const p = planificaciones.find((x) => x.id === Number(e.dataTransfer.getData("text/plain")));
    if (!p) return;
    const desplazamiento = diferenciaDias(p.fecha, dia);
    const cambios: Record<string, unknown> = { fecha: dia };
    if (p.fecha_fin) cambios.fecha_fin = sumarDias(p.fecha_fin, desplazamiento);
    if (hora !== undefined) {
      const duracion = p.hora_inicio && p.hora_fin ? aMinutos(p.hora_fin) - aMinutos(p.hora_inicio) : 120;
      const inicio = hora * 60;
      cambios.hora_inicio = aHora(inicio);
      cambios.hora_fin = aHora(Math.min(inicio + duracion, 23 * 60 + 59));
    }
    if (!desplazamiento && (hora === undefined || cambios.hora_inicio === p.hora_inicio)) return;
    try {
      await agro.actualizarPlanificacion(p.id, cambios);
      mostrar(
        `«${p.titulo}» movida al ${fechaCorta(dia)}${hora !== undefined ? ` a las ${cambios.hora_inicio}` : ""}`,
      );
      datos.recargar();
    } catch (err) {
      mostrar(mensajeError(err), "error");
    }
  };

  // ------------------------------------------------------------ vistas
  const dias = useMemo(() => {
    const n = vista === "mes" ? 42 : vista === "semana" ? 7 : 1;
    return Array.from({ length: n }, (_, i) => sumarDias(desde, i));
  }, [vista, desde]);
  const mesActual = fecha.slice(0, 7);

  const vistaMes = (
    <div className="overflow-hidden rounded-2xl border border-border bg-card">
      <div className="grid grid-cols-7 border-b border-border bg-muted/40">
        {DIAS_CORTOS.map((d) => (
          <div key={d} className="py-2 text-center text-[11px] font-bold text-muted-foreground uppercase">
            {d}
          </div>
        ))}
      </div>
      <div className="grid grid-cols-7">
        {dias.map((dia) => {
          const eventos = visibles.filter((p) => ocupa(p, dia));
          const sug = sugeridas.filter((s) => s.fecha === dia);
          // Con sugerencias se deja un renglón para ellas.
          const visiblesEnCelda = sug.length ? 2 : 3;
          const fuera = dia.slice(0, 7) !== mesActual;
          return (
            <div
              key={dia}
              onClick={() => nueva({ fecha: dia })}
              onDragOver={permitirSoltar}
              onDrop={soltar(dia)}
              className={`group/dia min-h-[104px] cursor-pointer border-r border-b border-border p-1.5 transition-colors last:border-r-0 hover:bg-muted/30 [&:nth-child(7n)]:border-r-0 ${
                fuera ? "bg-muted/20" : ""
              }`}
            >
              <div className="mb-1 flex items-center justify-between">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setFecha(dia);
                    setVista("dia");
                  }}
                  className={`flex h-6 min-w-6 items-center justify-center rounded-full px-1 text-xs font-bold transition-colors hover:bg-muted ${
                    dia === hoy()
                      ? "bg-primary text-primary-foreground hover:bg-primary"
                      : fuera
                        ? "text-muted-foreground/60"
                        : "text-foreground"
                  }`}
                >
                  {diaDelMes(dia)}
                </button>
                <Plus
                  size={13}
                  className="text-muted-foreground opacity-0 transition-opacity group-hover/dia:opacity-100"
                />
              </div>
              {/* Teléfono: solo puntos de color */}
              <div className="flex flex-wrap gap-1 sm:hidden">
                {eventos.slice(0, 6).map((p) => (
                  <span
                    key={p.id}
                    className="h-1.5 w-1.5 rounded-full"
                    style={{ backgroundColor: colorTipo(p.color) }}
                  />
                ))}
                {sug.length > 0 && (
                  <span className="h-1.5 w-1.5 rounded-full border border-muted-foreground" />
                )}
              </div>
              <div className="hidden space-y-0.5 sm:block">
                {eventos.slice(0, visiblesEnCelda).map((p) => (
                  <Evento
                    key={p.id}
                    p={p}
                    compacto
                    onAbrir={() => setDetalleId(p.id)}
                    onArrastrar={alArrastrar(p)}
                  />
                ))}
                {eventos.length > visiblesEnCelda && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setFecha(dia);
                      setVista("dia");
                    }}
                    className="px-1.5 text-[11px] font-bold text-muted-foreground hover:text-foreground"
                  >
                    +{eventos.length - visiblesEnCelda} más
                  </button>
                )}
                <SugerenciasDelDia lista={sug} onAbrir={setSugerencia} onVerTodas={() => setListaDia(dia)} />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );

  const vistaHoras = (
    <div className="overflow-hidden rounded-2xl border border-border bg-card">
      <div className="custom-scrollbar overflow-x-auto">
        <div className={vista === "semana" ? "min-w-[760px]" : ""}>
          {/* Cabecera y fila «todo el día» */}
          <div
            className="grid border-b border-border"
            style={{ gridTemplateColumns: `56px repeat(${dias.length}, minmax(0, 1fr))` }}
          >
            <div className="border-r border-border" />
            {dias.map((dia) => (
              <div key={dia} className="border-r border-border px-2 py-2 text-center last:border-r-0">
                <p className="text-[11px] font-bold text-muted-foreground uppercase">
                  {DIAS_CORTOS[diaSemana(dia)]}
                </p>
                <p
                  className={`mx-auto mt-0.5 flex h-7 w-7 items-center justify-center rounded-full text-sm font-black ${
                    dia === hoy() ? "bg-primary text-primary-foreground" : "text-foreground"
                  }`}
                >
                  {diaDelMes(dia)}
                </p>
              </div>
            ))}
            <div className="flex items-center justify-end border-t border-r border-border pr-2 text-[10px] font-semibold text-muted-foreground">
              Día
            </div>
            {dias.map((dia) => (
              <div
                key={dia}
                onDragOver={permitirSoltar}
                onDrop={soltar(dia)}
                className="min-h-[36px] space-y-0.5 border-t border-r border-border p-1 last:border-r-0"
              >
                {visibles
                  .filter((p) => ocupa(p, dia) && !conHora(p))
                  .map((p) => (
                    <Evento
                      key={p.id}
                      p={p}
                      onAbrir={() => setDetalleId(p.id)}
                      onArrastrar={alArrastrar(p)}
                    />
                  ))}
                {vista === "dia" ? (
                  sugeridas
                    .filter((s) => s.fecha === dia)
                    .map((s) => (
                      <EventoSugerido
                        key={`${s.lote_id}-${s.recomendacion_id}`}
                        s={s}
                        onAbrir={() => setSugerencia(s)}
                      />
                    ))
                ) : (
                  <SugerenciasDelDia
                    lista={sugeridas.filter((s) => s.fecha === dia)}
                    onAbrir={setSugerencia}
                    onVerTodas={() => setListaDia(dia)}
                  />
                )}
              </div>
            ))}
          </div>

          {/* Cuadrícula de horas */}
          <div className="custom-scrollbar max-h-[62vh] overflow-y-auto">
            <div
              className="relative grid"
              style={{ gridTemplateColumns: `56px repeat(${dias.length}, minmax(0, 1fr))` }}
            >
              <div className="border-r border-border">
                {HORAS.map((h) => (
                  <div key={h} style={{ height: ALTO_HORA }} className="relative">
                    <span
                      className={`absolute right-2 text-[10px] font-semibold text-muted-foreground tabular-nums ${
                        h === HORA_INICIO ? "top-0.5" : "-top-1.5"
                      }`}
                    >
                      {String(h).padStart(2, "0")}:00
                    </span>
                  </div>
                ))}
              </div>
              {dias.map((dia) => {
                const delDia = visibles.filter((p) => ocupa(p, dia) && conHora(p));
                // Carriles para que las actividades que se cruzan no se tapen.
                const carriles: number[] = [];
                const ubicadas = delDia
                  .slice()
                  .sort((a, b) => a.hora_inicio!.localeCompare(b.hora_inicio!))
                  .map((p) => {
                    const ini = aMinutos(p.hora_inicio!);
                    const fin = p.hora_fin ? aMinutos(p.hora_fin) : ini + 60;
                    let carril = carriles.findIndex((libre) => libre <= ini);
                    if (carril === -1) carril = carriles.push(0) - 1;
                    carriles[carril] = fin;
                    return { p, ini, fin, carril };
                  });
                const total = Math.max(1, carriles.length);
                return (
                  <div key={dia} className="relative border-r border-border last:border-r-0">
                    {HORAS.map((h) => (
                      <div
                        key={h}
                        style={{ height: ALTO_HORA }}
                        onClick={() => nueva({ fecha: dia, hora_inicio: `${String(h).padStart(2, "0")}:00` })}
                        onDragOver={permitirSoltar}
                        onDrop={soltar(dia, h)}
                        className="cursor-pointer border-b border-border/60 transition-colors hover:bg-primary/5"
                      />
                    ))}
                    {ubicadas.map(({ p, ini, fin, carril }) => {
                      const top = ((ini - HORA_INICIO * 60) / 60) * ALTO_HORA;
                      const alto = Math.max(22, ((fin - ini) / 60) * ALTO_HORA - 2);
                      const color = colorTipo(p.color);
                      return (
                        <button
                          key={p.id}
                          type="button"
                          draggable
                          onDragStart={alArrastrar(p)}
                          onClick={() => setDetalleId(p.id)}
                          className="absolute overflow-hidden rounded-md border-l-[3px] px-1.5 py-1 text-left text-[11px] leading-tight text-foreground shadow-sm transition-[filter] hover:brightness-95 dark:hover:brightness-125"
                          style={{
                            top: Math.max(0, top),
                            height: alto,
                            left: `calc(${(carril / total) * 100}% + 2px)`,
                            width: `calc(${100 / total}% - 4px)`,
                            borderLeftColor: color,
                            backgroundColor: `color-mix(in oklab, ${color} 18%, var(--card))`,
                          }}
                        >
                          <p className="truncate font-bold">{p.titulo}</p>
                          <p className="truncate opacity-70">
                            {p.hora_inicio}
                            {p.hora_fin ? `–${p.hora_fin}` : ""} · {p.lote}
                          </p>
                          {p.asignados.length === 0 && (
                            <p className="truncate font-bold text-destructive">Sin asignar</p>
                          )}
                        </button>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  // ------------------------------------------------------------ render
  if (catalogos.error) return <ErrorCarga mensaje={catalogos.error} onReintentar={catalogos.recargar} />;
  if (!catalogos.datos) return <Cargando />;
  const cat = catalogos.datos;

  return (
    <div className="space-y-4">
      {avisos}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setFecha(hoy())}
            className="h-9 rounded-lg border border-border px-3 text-sm font-bold transition-colors hover:bg-muted"
          >
            Hoy
          </button>
          <button
            type="button"
            onClick={() => mover(-1)}
            aria-label="Anterior"
            className="flex h-9 w-9 items-center justify-center rounded-lg transition-colors hover:bg-muted"
          >
            <ChevronLeft size={18} />
          </button>
          <button
            type="button"
            onClick={() => mover(1)}
            aria-label="Siguiente"
            className="flex h-9 w-9 items-center justify-center rounded-lg transition-colors hover:bg-muted"
          >
            <ChevronRight size={18} />
          </button>
          <h2 className="ml-1 text-lg font-black tracking-tight text-foreground first-letter:uppercase">
            {tituloRango(vista, fecha)}
          </h2>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex rounded-lg border border-border p-0.5">
            {(["mes", "semana", "dia"] as Vista[]).map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => setVista(v)}
                className={`rounded-md px-3 py-1.5 text-xs font-bold capitalize transition-colors ${
                  vista === v
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {v === "dia" ? "Día" : v}
              </button>
            ))}
          </div>
          <button type="button" onClick={() => nueva()} className={claseBoton}>
            <Plus size={16} /> Nueva actividad
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <select
          className={cn(claseControl, "h-9 w-auto")}
          value={filtroLote}
          onChange={(e) => setFiltroLote(e.target.value ? Number(e.target.value) : "")}
          aria-label="Filtrar por lote"
        >
          <option value="">Todos los lotes</option>
          {cat.lotes.map((l) => (
            <option key={l.id} value={l.id}>
              {l.nombre_lote}
            </option>
          ))}
        </select>
        <select
          className={cn(claseControl, "h-9 w-auto")}
          value={filtroTipo}
          onChange={(e) => setFiltroTipo(e.target.value ? Number(e.target.value) : "")}
          aria-label="Filtrar por tipo"
        >
          <option value="">Todas las actividades</option>
          {cat.tipos.map((t) => (
            <option key={t.id} value={t.id}>
              {t.nombre}
            </option>
          ))}
        </select>
        <label className="flex h-9 cursor-pointer items-center gap-2 rounded-lg border border-border px-3 text-xs font-bold text-muted-foreground">
          <input
            type="checkbox"
            className="accent-primary"
            checked={verSugerencias}
            onChange={(e) => setVerSugerencias(e.target.checked)}
          />
          <Lightbulb size={14} /> Sugerencias {sugerencias.length > 0 && `(${filtrar(sugerencias).length})`}
        </label>
        {datos.cargando && <span className="text-xs text-muted-foreground">Actualizando…</span>}
      </div>

      {datos.error ? (
        <ErrorCarga mensaje={datos.error} onReintentar={datos.recargar} />
      ) : vista === "mes" ? (
        vistaMes
      ) : (
        vistaHoras
      )}

      {vista === "dia" &&
        !datos.cargando &&
        visibles.filter((p) => ocupa(p, fecha)).length === 0 &&
        sugeridas.filter((s) => s.fecha === fecha).length === 0 && (
          <p className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
            <CalendarDays size={14} /> No hay actividades este día. Toca una hora para planificar.
          </p>
        )}

      {formulario && (
        <FormularioActividad
          onCerrar={() => setFormulario(null)}
          catalogos={cat}
          inicial={formulario.inicial}
          editar={formulario.editar}
          onGuardado={(mensaje, f) => {
            setFormulario(null);
            mostrar(mensaje);
            if (f < desde || f > hasta) setFecha(f);
            datos.recargar();
            catalogos.recargar();
          }}
        />
      )}
      <DetalleActividad
        key={(detalle ?? detalleSuelto)?.id ?? 0}
        actividad={detalle ?? detalleSuelto}
        catalogos={cat}
        onCerrar={() => {
          setDetalleId(null);
          setDetalleSuelto(null);
        }}
        onEditar={(p) => {
          setDetalleId(null);
          setDetalleSuelto(null);
          setFormulario({ inicial: {}, editar: p });
        }}
        onCambio={alCambiar}
      />
      {listaDia && (
        <Modal
          abierto
          onCerrar={() => setListaDia(null)}
          titulo="Sugerencias del día"
          subtitulo={fechaLarga(listaDia)}
        >
          <ul className="divide-y divide-border">
            {sugeridas
              .filter((s) => s.fecha === listaDia)
              .map((s) => (
                <li key={`${s.lote_id}-${s.recomendacion_id}`}>
                  <button
                    type="button"
                    onClick={() => {
                      setListaDia(null);
                      setSugerencia(s);
                    }}
                    className="flex w-full items-center gap-3 rounded-lg px-2 py-3 text-left transition-colors hover:bg-muted"
                  >
                    <PuntoColor color={s.color} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-bold text-foreground">{s.titulo}</span>
                      <span className="block truncate text-xs text-muted-foreground">
                        {s.lote} · prioridad {s.prioridad.toLowerCase()}
                      </span>
                    </span>
                    <ChevronRight size={16} className="shrink-0 text-muted-foreground" />
                  </button>
                </li>
              ))}
          </ul>
        </Modal>
      )}
      <DetalleSugerencia
        key={
          sugerencia ? `${sugerencia.lote_id}-${sugerencia.recomendacion_id}-${sugerencia.fecha}` : "ninguna"
        }
        sugerencia={sugerencia}
        onCerrar={() => setSugerencia(null)}
        onCambio={alCambiar}
        onPlanificar={(s) => {
          setSugerencia(null);
          setFormulario({
            inicial: {
              fecha: s.fecha,
              lote_id: s.lote_id,
              tipo_tarea_id: s.tipo_tarea_id,
              titulo: `${s.titulo} · ${s.lote}`,
              observacion: s.descripcion,
              recomendacion_id: s.recomendacion_id,
              recomendacion: s.titulo,
            },
          });
        }}
      />
    </div>
  );
}
