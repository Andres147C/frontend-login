"use client";

import { useState } from "react";
import {
  AlertTriangle,
  CalendarDays,
  Clock,
  Lightbulb,
  Loader2,
  MapPin,
  Package,
  Pencil,
  Repeat,
  Users,
  XCircle,
} from "lucide-react";
import { agro, Catalogos, Planificacion, Sugerencia } from "@/services/agronomia";
import { edadTexto, fechaCorta, fechaLarga } from "@/lib/fechas";
import { SelectorEstudiantes } from "./selector-estudiantes";
import {
  EstadoBadge,
  Modal,
  PuntoColor,
  claseBoton,
  claseBotonSecundario,
  claseControl,
  mensajeError,
} from "./ui";
import { cn } from "@/lib/utils";

/** Detalle de una actividad: asignaciones, insumos, edición y cancelación. */
export function DetalleActividad({
  actividad,
  catalogos,
  onCerrar,
  onEditar,
  onCambio,
}: {
  actividad: Planificacion | null;
  catalogos: Catalogos;
  onCerrar: () => void;
  onEditar: (p: Planificacion) => void;
  onCambio: (mensaje: string, tipo?: "ok" | "error") => void;
}) {
  // El padre lo vuelve a montar (key) al cambiar de actividad.
  const [modo, setModo] = useState<"ver" | "asignar" | "cancelar">("ver");
  const [cursoId, setCursoId] = useState<number | null>(actividad?.curso_id ?? null);
  const [seleccion, setSeleccion] = useState<number[]>(actividad?.asignados.map((a) => a.usuario_id) ?? []);
  const [ocupado, setOcupado] = useState(false);

  if (!actividad) return null;
  const a = actividad;
  const terminadas = a.asignados.filter((x) => x.estado === "FINALIZADA").length;

  const guardarAsignacion = async () => {
    setOcupado(true);
    try {
      const r = await agro.asignar(a.id, seleccion, cursoId ?? undefined);
      onCambio(`Asignada a ${r.asignados.length} estudiante(s)`);
    } catch (e) {
      onCambio(mensajeError(e), "error");
    } finally {
      setOcupado(false);
    }
  };

  const cancelar = async (serie: boolean) => {
    setOcupado(true);
    try {
      const r = await agro.cancelar(a.id, serie);
      onCambio(r.canceladas > 1 ? `${r.canceladas} actividades canceladas` : "Actividad cancelada");
    } catch (e) {
      onCambio(mensajeError(e), "error");
    } finally {
      setOcupado(false);
    }
  };

  const pie =
    modo === "asignar" ? (
      <>
        <button type="button" onClick={() => setModo("ver")} className={claseBotonSecundario}>
          Volver
        </button>
        <button type="button" onClick={guardarAsignacion} disabled={ocupado} className={claseBoton}>
          {ocupado && <Loader2 size={16} className="animate-spin" />} Guardar asignación
        </button>
      </>
    ) : modo === "cancelar" ? (
      <>
        <button type="button" onClick={() => setModo("ver")} className={claseBotonSecundario}>
          No cancelar
        </button>
        {a.serie_id && (
          <button
            type="button"
            onClick={() => cancelar(true)}
            disabled={ocupado}
            className={claseBotonSecundario}
          >
            Esta y las siguientes
          </button>
        )}
        <button
          type="button"
          onClick={() => cancelar(false)}
          disabled={ocupado}
          className={`${claseBoton} bg-destructive text-destructive-foreground`}
        >
          {ocupado && <Loader2 size={16} className="animate-spin" />}{" "}
          {a.serie_id ? "Solo esta" : "Cancelar actividad"}
        </button>
      </>
    ) : (
      <>
        <button
          type="button"
          onClick={() => setModo("cancelar")}
          className={`${claseBotonSecundario} text-destructive`}
        >
          <XCircle size={16} /> Cancelar
        </button>
        <button type="button" onClick={() => onEditar(a)} className={claseBotonSecundario}>
          <Pencil size={16} /> Editar
        </button>
        <button type="button" onClick={() => setModo("asignar")} className={claseBoton}>
          <Users size={16} /> {a.asignados.length ? "Cambiar estudiantes" : "Asignar estudiantes"}
        </button>
      </>
    );

  return (
    <Modal abierto onCerrar={onCerrar} titulo={a.titulo} subtitulo={a.tipo} pie={pie} ancho="max-w-xl">
      {modo === "asignar" ? (
        <SelectorEstudiantes
          cursos={catalogos.cursos}
          cursoId={cursoId}
          onCurso={setCursoId}
          seleccion={seleccion}
          onSeleccion={setSeleccion}
          nombresIniciales={Object.fromEntries(a.asignados.map((x) => [x.usuario_id, x.nombre]))}
        />
      ) : modo === "cancelar" ? (
        <div className="space-y-2 text-sm">
          <p className="font-bold text-foreground">¿Cancelar esta actividad?</p>
          <p className="text-muted-foreground">
            Se cancelarán también las tareas de los estudiantes que aún no la terminan. El historial se
            conserva.
            {a.serie_id && " Esta actividad se repite: puedes cancelar solo esta o también las siguientes."}
          </p>
        </div>
      ) : (
        <div className="space-y-5 text-sm">
          <ul className="space-y-2 text-foreground">
            <li className="flex items-center gap-2.5">
              <PuntoColor color={a.color} className="mx-[3px]" /> {a.tipo}
            </li>
            <li className="flex items-center gap-2.5">
              <CalendarDays size={16} className="text-muted-foreground" />
              <span className="first-letter:uppercase">{fechaLarga(a.fecha)}</span>
              {a.fecha_fin && a.fecha_fin !== a.fecha && <span>al {fechaCorta(a.fecha_fin)}</span>}
            </li>
            <li className="flex items-center gap-2.5">
              <Clock size={16} className="text-muted-foreground" />
              {a.hora_inicio ? `${a.hora_inicio}${a.hora_fin ? ` – ${a.hora_fin}` : ""}` : "Todo el día"}
              {a.serie_id && (
                <span className="flex items-center gap-1 rounded-md bg-muted px-1.5 py-0.5 text-[11px] font-bold text-muted-foreground">
                  <Repeat size={11} /> Se repite
                </span>
              )}
            </li>
            <li className="flex items-center gap-2.5">
              <MapPin size={16} className="text-muted-foreground" /> {a.lote}
              {a.planta && <span className="text-muted-foreground">· planta {a.planta}</span>}
            </li>
            {a.recomendacion && (
              <li className="flex items-center gap-2.5 text-muted-foreground">
                <Lightbulb size={16} /> Recomendación: {a.recomendacion}
              </li>
            )}
          </ul>

          {a.observacion && (
            <p className="rounded-lg bg-muted/60 px-3 py-2 text-foreground">{a.observacion}</p>
          )}

          <div>
            <h3 className="mb-2 flex items-center gap-2 text-xs font-black text-muted-foreground uppercase">
              <Package size={14} /> Insumos planificados
            </h3>
            {a.insumos.length === 0 ? (
              <p className="text-xs text-muted-foreground">Sin insumos.</p>
            ) : (
              <ul className="space-y-1">
                {a.insumos.map((i) => (
                  <li key={i.insumo_id} className="flex items-center justify-between gap-3">
                    <span>{i.nombre}</span>
                    <span className="flex items-center gap-2 font-semibold tabular-nums">
                      {i.cantidad} {i.unidad}
                      {i.cantidad > i.stock && (
                        <span
                          title={`Hay ${i.stock} ${i.unidad}`}
                          className="flex items-center gap-1 text-[11px] font-bold text-destructive"
                        >
                          <AlertTriangle size={12} /> hay {i.stock}
                        </span>
                      )}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div>
            <h3 className="mb-2 flex items-center justify-between text-xs font-black text-muted-foreground uppercase">
              <span className="flex items-center gap-2">
                <Users size={14} /> Estudiantes {a.curso && `· ${a.curso}`}
              </span>
              {a.asignados.length > 0 && (
                <span className="normal-case">
                  {terminadas}/{a.asignados.length} terminadas
                </span>
              )}
            </h3>
            {a.asignados.length === 0 ? (
              <p className="rounded-lg bg-warning/10 px-3 py-2 text-xs font-semibold text-foreground">
                Aún no tiene estudiantes asignados.
              </p>
            ) : (
              <ul className="custom-scrollbar max-h-52 divide-y divide-border overflow-y-auto rounded-lg border border-border">
                {a.asignados.map((x) => (
                  <li key={x.tarea_id} className="flex items-center justify-between gap-3 px-3 py-2">
                    <span className="truncate">{x.nombre}</span>
                    <EstadoBadge estado={x.estado} />
                  </li>
                ))}
              </ul>
            )}
          </div>
          {a.creado_por && (
            <p className="text-[11px] text-muted-foreground">Planificada por {a.creado_por}</p>
          )}
        </div>
      )}
    </Modal>
  );
}

const PRIORIDAD: Record<string, string> = {
  ALTA: "bg-destructive/10 text-destructive",
  MEDIA: "bg-warning/15 text-warning-foreground dark:text-warning",
  BAJA: "bg-muted text-muted-foreground",
};

/** Sugerencia del calendario: planificarla o descartarla por este mes. */
export function DetalleSugerencia({
  sugerencia,
  onCerrar,
  onPlanificar,
  onCambio,
}: {
  sugerencia: Sugerencia | null;
  onCerrar: () => void;
  onPlanificar: (s: Sugerencia) => void;
  onCambio: (mensaje: string, tipo?: "ok" | "error") => void;
}) {
  const [descartando, setDescartando] = useState(false);
  const [motivo, setMotivo] = useState("");
  const [ocupado, setOcupado] = useState(false);

  if (!sugerencia) return null;
  const s = sugerencia;

  const descartar = async () => {
    setOcupado(true);
    try {
      await agro.descartar(s, motivo.trim() || undefined);
      onCambio("Sugerencia descartada por este mes");
    } catch (e) {
      onCambio(mensajeError(e), "error");
    } finally {
      setOcupado(false);
    }
  };

  return (
    <Modal
      abierto
      onCerrar={onCerrar}
      titulo={s.titulo}
      subtitulo={`Sugerencia para ${s.lote}`}
      pie={
        descartando ? (
          <>
            <button type="button" onClick={() => setDescartando(false)} className={claseBotonSecundario}>
              Volver
            </button>
            <button type="button" onClick={descartar} disabled={ocupado} className={claseBoton}>
              {ocupado && <Loader2 size={16} className="animate-spin" />} Descartar este mes
            </button>
          </>
        ) : (
          <>
            <button type="button" onClick={() => setDescartando(true)} className={claseBotonSecundario}>
              Descartar
            </button>
            <button type="button" onClick={() => onPlanificar(s)} className={claseBoton}>
              Planificar
            </button>
          </>
        )
      }
    >
      {descartando ? (
        <label className="flex flex-col gap-1.5 text-sm">
          <span className="font-bold">¿Por qué no aplica este mes? (opcional)</span>
          <textarea
            className={cn(claseControl, "h-24 resize-none py-2")}
            value={motivo}
            maxLength={500}
            onChange={(e) => setMotivo(e.target.value)}
            placeholder="Ej.: llovió toda la semana, ya se hizo con otro grupo…"
          />
        </label>
      ) : (
        <div className="space-y-4 text-sm">
          <div className="flex flex-wrap items-center gap-2">
            <span className={`rounded-md px-2 py-0.5 text-[11px] font-bold ${PRIORIDAD[s.prioridad]}`}>
              Prioridad {s.prioridad.toLowerCase()}
            </span>
            <span className="flex items-center gap-1.5 rounded-md bg-muted px-2 py-0.5 text-[11px] font-bold text-muted-foreground">
              <PuntoColor color={s.color} className="h-2 w-2" /> {s.tipo}
            </span>
            {s.frecuencia_dias && (
              <span className="rounded-md bg-muted px-2 py-0.5 text-[11px] font-bold text-muted-foreground">
                Cada {s.frecuencia_dias} días
              </span>
            )}
          </div>
          <p className="text-foreground">{s.descripcion}</p>
          <p className="text-xs text-muted-foreground">
            Se sugiere para el <span className="font-semibold">{fechaLarga(s.fecha)}</span>
            {s.edad_meses !== null && ` porque la plantación tendrá ${edadTexto(s.edad_meses)}`}.
          </p>
          {s.fuente && <p className="text-[11px] text-muted-foreground">Fuente: {s.fuente}</p>}
        </div>
      )}
    </Modal>
  );
}
