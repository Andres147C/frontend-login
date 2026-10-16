"use client";

import { FormEvent, useState } from "react";
import { CalendarPlus, Loader2, Map as MapIcon, Pencil, Plus, Shovel, Sprout, Trees } from "lucide-react";
import Link from "next/link";
import { agro, DetalleLote, Lote } from "@/services/agronomia";
import { edadTexto, etapaCultivo, fechaCorta, fechaRelativa, hoy } from "@/lib/fechas";
import {
  Cargando,
  Campo,
  ErrorCarga,
  EstadoBadge,
  Modal,
  PuntoColor,
  Vacio,
  claseBoton,
  claseBotonSecundario,
  claseControl,
  mensajeError,
  useAvisos,
  useCarga,
} from "./ui";

type ModoSiembra = "fecha" | "edad";

/** Formulario del lote: datos básicos y si ya está plantado (fecha o edad) o se prepara el terreno. */
function FormularioLote({
  lote,
  onCerrar,
  onGuardado,
}: {
  lote: Lote | null;
  onCerrar: () => void;
  onGuardado: (l: Lote) => void;
}) {
  // Se monta cada vez que se abre (key en el padre): el estado inicial sale de las props.
  const edad = lote?.edad_meses ?? null;
  const [f, setF] = useState({
    codigo_lote: lote?.codigo_lote ?? "",
    nombre_lote: lote?.nombre_lote ?? "",
    ubicacion: lote?.ubicacion ?? "",
    area_hectareas: lote?.area_hectareas?.toString() ?? "",
    variedad: lote?.variedad ?? "",
    cantidad_arboles: lote?.cantidad_arboles?.toString() ?? "",
    fecha_siembra: lote && !lote.fecha_siembra_estimada ? (lote.fecha_siembra ?? "") : "",
    edad_anios: edad !== null ? String(Math.floor(edad / 12)) : "",
    edad_meses: edad !== null ? String(edad % 12) : "",
    estado: lote?.estado ?? "ACTIVO",
  });
  const [plantado, setPlantado] = useState(lote ? lote.etapa === "PLANTADO" : true);
  // Un lote con fecha estimada se edita por su edad.
  const [modo, setModo] = useState<ModoSiembra>(lote?.fecha_siembra_estimada ? "edad" : "fecha");
  const [error, setError] = useState<string | null>(null);
  const [guardando, setGuardando] = useState(false);

  const cambiar = (campo: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setF({ ...f, [campo]: e.target.value });
  const numero = (v: string) => (v.trim() === "" ? undefined : Number(v));

  const enviar = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (plantado && modo === "fecha" && !f.fecha_siembra) return setError("Indique la fecha de siembra");
    if (plantado && modo === "edad" && !f.edad_anios && !f.edad_meses)
      return setError("Indique la edad de la plantación");
    setGuardando(true);
    try {
      const guardado = await agro.guardarLote(
        {
          codigo_lote: f.codigo_lote,
          nombre_lote: f.nombre_lote,
          ubicacion: f.ubicacion,
          area_hectareas: numero(f.area_hectareas),
          variedad: f.variedad,
          cantidad_arboles: numero(f.cantidad_arboles),
          etapa: plantado ? "PLANTADO" : "PREPARACION_TERRENO",
          fecha_siembra: plantado && modo === "fecha" ? f.fecha_siembra : undefined,
          edad_anios: plantado && modo === "edad" ? (numero(f.edad_anios) ?? 0) : undefined,
          edad_meses: plantado && modo === "edad" ? (numero(f.edad_meses) ?? 0) : undefined,
          ...(lote ? { estado: f.estado } : {}),
        },
        lote?.id,
      );
      onGuardado(guardado);
    } catch (err) {
      setError(mensajeError(err));
    } finally {
      setGuardando(false);
    }
  };

  return (
    <Modal
      abierto
      onCerrar={onCerrar}
      titulo={lote ? `Editar ${lote.nombre_lote}` : "Nuevo lote"}
      subtitulo="Configura la plantación para que el calendario sugiera las labores según su edad"
      pie={
        <>
          <button type="button" onClick={onCerrar} className={claseBotonSecundario}>
            Cancelar
          </button>
          <button type="submit" form="form-lote" disabled={guardando} className={claseBoton}>
            {guardando && <Loader2 size={16} className="animate-spin" />}{" "}
            {lote ? "Guardar cambios" : "Registrar lote"}
          </button>
        </>
      }
    >
      <form id="form-lote" onSubmit={enviar} className="space-y-5">
        <div className="grid gap-3 sm:grid-cols-3">
          <Campo etiqueta="Código">
            <input
              className={claseControl}
              value={f.codigo_lote}
              onChange={cambiar("codigo_lote")}
              maxLength={50}
              required
              placeholder="L006"
            />
          </Campo>
          <Campo etiqueta="Nombre" className="sm:col-span-2">
            <input
              className={claseControl}
              value={f.nombre_lote}
              onChange={cambiar("nombre_lote")}
              maxLength={100}
              required
              placeholder="Lote Norte"
            />
          </Campo>
          <Campo etiqueta="Ubicación" className="sm:col-span-2">
            <input
              className={claseControl}
              value={f.ubicacion}
              onChange={cambiar("ubicacion")}
              maxLength={150}
              placeholder="Campus El Carmen"
            />
          </Campo>
          <Campo etiqueta="Área (ha)">
            <input
              type="number"
              min={0.01}
              step="0.01"
              className={claseControl}
              value={f.area_hectareas}
              onChange={cambiar("area_hectareas")}
            />
          </Campo>
        </div>

        <div>
          <p className="mb-2 text-xs font-bold text-foreground">¿El lote ya está plantado?</p>
          <div className="grid grid-cols-2 gap-2">
            {[
              {
                v: true,
                icono: <Sprout size={18} />,
                titulo: "Sí, ya tiene árboles",
                texto: "Indica cuándo se sembró o su edad",
              },
              {
                v: false,
                icono: <Shovel size={18} />,
                titulo: "No, se prepara el terreno",
                texto: "Los registros empiezan desde cero",
              },
            ].map((o) => (
              <button
                key={String(o.v)}
                type="button"
                onClick={() => setPlantado(o.v)}
                className={`flex flex-col items-start gap-1 rounded-xl border p-3 text-left transition-colors ${
                  plantado === o.v ? "border-primary bg-primary/5" : "border-border hover:bg-muted"
                }`}
              >
                <span className={plantado === o.v ? "text-primary" : "text-muted-foreground"}>{o.icono}</span>
                <span className="text-sm font-bold text-foreground">{o.titulo}</span>
                <span className="text-[11px] text-muted-foreground">{o.texto}</span>
              </button>
            ))}
          </div>
        </div>

        {plantado && (
          <div className="space-y-3 rounded-xl bg-muted/50 p-4">
            <div className="flex gap-4 text-sm">
              {(["fecha", "edad"] as ModoSiembra[]).map((m) => (
                <label key={m} className="flex items-center gap-2">
                  <input
                    type="radio"
                    name="modo"
                    checked={modo === m}
                    onChange={() => setModo(m)}
                    className="accent-primary"
                  />
                  {m === "fecha" ? "Conozco la fecha de siembra" : "Solo sé su edad"}
                </label>
              ))}
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              {modo === "fecha" ? (
                <Campo etiqueta="Fecha de siembra">
                  <input
                    type="date"
                    max={hoy()}
                    className={claseControl}
                    value={f.fecha_siembra}
                    onChange={cambiar("fecha_siembra")}
                  />
                </Campo>
              ) : (
                <>
                  <Campo etiqueta="Años">
                    <input
                      type="number"
                      min={0}
                      max={80}
                      className={claseControl}
                      value={f.edad_anios}
                      onChange={cambiar("edad_anios")}
                    />
                  </Campo>
                  <Campo etiqueta="Meses">
                    <input
                      type="number"
                      min={0}
                      max={11}
                      className={claseControl}
                      value={f.edad_meses}
                      onChange={cambiar("edad_meses")}
                    />
                  </Campo>
                </>
              )}
              <Campo etiqueta="Número de árboles">
                <input
                  type="number"
                  min={0}
                  className={claseControl}
                  value={f.cantidad_arboles}
                  onChange={cambiar("cantidad_arboles")}
                />
              </Campo>
            </div>
            <Campo etiqueta="Variedad (opcional)">
              <input
                className={claseControl}
                value={f.variedad}
                onChange={cambiar("variedad")}
                maxLength={60}
              />
            </Campo>
          </div>
        )}

        {lote && (
          <Campo etiqueta="Estado" className="sm:w-1/3">
            <select className={claseControl} value={f.estado} onChange={cambiar("estado")}>
              <option value="ACTIVO">Activo</option>
              <option value="INACTIVO">Inactivo</option>
            </select>
          </Campo>
        )}

        {error && (
          <p
            role="alert"
            className="rounded-lg bg-destructive/10 px-3 py-2 text-sm font-semibold text-destructive"
          >
            {error}
          </p>
        )}
      </form>
    </Modal>
  );
}

/** Dashboard del lote: actividades por tipo, insumos y lo que viene. */
function DetalleDeLote({
  id,
  onCerrar,
  onEditar,
}: {
  id: number;
  onCerrar: () => void;
  onEditar: (l: Lote) => void;
}) {
  const { datos: d, error } = useCarga<DetalleLote>(() => agro.lote(id), [id]);
  const maxTipo = Math.max(1, ...(d?.porTipo.map((t) => t.finalizadas + t.pendientes) ?? [1]));

  return (
    <Modal
      abierto
      onCerrar={onCerrar}
      titulo={d?.lote.nombre_lote ?? "Lote"}
      subtitulo={d ? `${d.lote.codigo_lote} · ${etapaCultivo(d.lote.etapa, d.lote.edad_meses)}` : undefined}
      ancho="max-w-3xl"
      pie={
        d && (
          <>
            <button type="button" onClick={() => onEditar(d.lote)} className={claseBotonSecundario}>
              <Pencil size={16} /> Editar
            </button>
            <Link href={`/dashboard/agronomia/calendario?nueva=1&lote=${d.lote.id}`} className={claseBoton}>
              <CalendarPlus size={16} /> Planificar actividad
            </Link>
          </>
        )
      }
    >
      {error ? (
        <p className="text-sm text-destructive">{error}</p>
      ) : !d ? (
        <Cargando />
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              {
                t: "Edad",
                v: d.lote.etapa === "PLANTADO" ? edadTexto(d.lote.edad_meses) : "—",
                s: d.lote.fecha_siembra_estimada
                  ? "fecha estimada"
                  : d.lote.fecha_siembra
                    ? `desde ${fechaCorta(d.lote.fecha_siembra, true)}`
                    : "sin plantar",
              },
              {
                t: "Árboles",
                v: d.lote.cantidad_arboles ?? "—",
                s: `${d.lote.plantas_registradas} con código`,
              },
              {
                t: "Área",
                v: d.lote.area_hectareas ? `${d.lote.area_hectareas} ha` : "—",
                s: d.lote.ubicacion ?? "",
              },
              {
                t: "Pendientes",
                v: d.lote.tareas_pendientes,
                s: d.lote.tareas_vencidas ? `${d.lote.tareas_vencidas} vencidas` : "ninguna vencida",
              },
            ].map((k) => (
              <div key={k.t} className="rounded-xl border border-border p-3">
                <p className="text-[11px] font-bold text-muted-foreground">{k.t}</p>
                <p className="mt-1 truncate text-lg font-black text-foreground">{k.v}</p>
                <p
                  className={`truncate text-[11px] ${k.t === "Pendientes" && d.lote.tareas_vencidas ? "font-bold text-destructive" : "text-muted-foreground"}`}
                >
                  {k.s}
                </p>
              </div>
            ))}
          </div>

          <div className="grid gap-6 sm:grid-cols-2">
            <div>
              <h3 className="mb-3 text-xs font-black text-muted-foreground uppercase">
                Actividades por tipo
              </h3>
              {d.porTipo.length === 0 ? (
                <p className="text-xs text-muted-foreground">Sin actividades registradas.</p>
              ) : (
                <ul className="space-y-2.5">
                  {d.porTipo.map((t) => (
                    <li key={t.tipo}>
                      <div className="mb-1 flex justify-between text-xs">
                        <span className="flex items-center gap-1.5 font-semibold">
                          <PuntoColor color={t.color} className="h-2 w-2" /> {t.tipo}
                        </span>
                        <span className="text-muted-foreground tabular-nums">
                          {t.finalizadas} hechas · {t.pendientes} pendientes
                        </span>
                      </div>
                      <div className="flex h-2 overflow-hidden rounded-full bg-muted">
                        <div
                          className="h-full bg-primary"
                          style={{ width: `${(t.finalizadas / maxTipo) * 100}%` }}
                        />
                        <div
                          className="h-full bg-primary/30"
                          style={{ width: `${(t.pendientes / maxTipo) * 100}%` }}
                        />
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <div>
              <h3 className="mb-3 text-xs font-black text-muted-foreground uppercase">
                Insumos: planificado vs. usado
              </h3>
              {d.insumos.length === 0 ? (
                <p className="text-xs text-muted-foreground">Aún no se han planificado insumos.</p>
              ) : (
                <ul className="space-y-1.5 text-xs">
                  {d.insumos.map((i) => (
                    <li key={i.nombre} className="flex justify-between gap-3">
                      <span className="font-semibold">{i.nombre}</span>
                      <span className="text-muted-foreground tabular-nums">
                        {i.usado} / {i.planificado} {i.unidad}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          <div className="grid gap-6 sm:grid-cols-2">
            <div>
              <h3 className="mb-2 text-xs font-black text-muted-foreground uppercase">
                Próximas actividades
              </h3>
              {d.proximas.length === 0 ? (
                <p className="text-xs text-muted-foreground">No hay actividades planificadas.</p>
              ) : (
                <ul className="space-y-1.5 text-xs">
                  {d.proximas.map((p) => (
                    <li key={p.id} className="flex items-center gap-2">
                      <PuntoColor color={p.color} className="h-2 w-2" />
                      <span className="w-16 shrink-0 font-bold text-muted-foreground">
                        {fechaRelativa(p.fecha)}
                      </span>
                      <span className="truncate">{p.titulo}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <div>
              <h3 className="mb-2 text-xs font-black text-muted-foreground uppercase">Historial reciente</h3>
              {d.historial.length === 0 ? (
                <p className="text-xs text-muted-foreground">Sin historial.</p>
              ) : (
                <ul className="custom-scrollbar max-h-48 space-y-1.5 overflow-y-auto text-xs">
                  {d.historial.map((h) => (
                    <li key={h.id} className="flex items-center gap-2">
                      <PuntoColor color={h.color} className="h-2 w-2" />
                      <span className="w-14 shrink-0 text-muted-foreground">
                        {h.fecha_inicio ? fechaCorta(h.fecha_inicio) : "—"}
                      </span>
                      <span className="min-w-0 flex-1 truncate">
                        {h.tipo} · {h.responsable}
                      </span>
                      <EstadoBadge estado={h.estado} />
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      )}
    </Modal>
  );
}

export function Lotes() {
  const { datos, error, cargando, recargar } = useCarga(agro.lotes);
  const [formulario, setFormulario] = useState<{ lote: Lote | null } | null>(null);
  const [detalle, setDetalle] = useState<number | null>(null);
  const { mostrar, nodo } = useAvisos();

  if (error) return <ErrorCarga mensaje={error} onReintentar={recargar} />;
  if (cargando && !datos) return <Cargando />;
  const lotes = datos ?? [];

  return (
    <div className="space-y-4">
      {nodo}
      <div className="flex justify-end">
        <button type="button" onClick={() => setFormulario({ lote: null })} className={claseBoton}>
          <Plus size={16} /> Nuevo lote
        </button>
      </div>
      {lotes.length === 0 ? (
        <Vacio
          icono={<MapIcon size={22} />}
          titulo="Sin lotes"
          texto="Registra el primer lote para empezar a planificar."
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {lotes.map((l) => (
            <button
              key={l.id}
              type="button"
              onClick={() => setDetalle(l.id)}
              className={`group flex flex-col gap-3 rounded-2xl border border-border bg-card p-5 text-left shadow-sm transition-[border-color,box-shadow] hover:border-primary/40 hover:shadow-md ${
                l.estado === "INACTIVO" ? "opacity-60" : ""
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  <span
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${l.etapa === "PLANTADO" ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"}`}
                  >
                    {l.etapa === "PLANTADO" ? <Trees size={20} /> : <Shovel size={20} />}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate font-bold text-foreground">{l.nombre_lote}</p>
                    <p className="text-xs text-muted-foreground">
                      {l.codigo_lote}
                      {l.ubicacion ? ` · ${l.ubicacion}` : ""}
                    </p>
                  </div>
                </div>
                {l.estado === "INACTIVO" && (
                  <span className="rounded-md bg-muted px-2 py-0.5 text-[11px] font-bold text-muted-foreground">
                    Inactivo
                  </span>
                )}
              </div>
              <div className="grid grid-cols-3 gap-2 border-t border-border pt-3 text-xs">
                <div>
                  <p className="text-muted-foreground">Etapa</p>
                  <p className="font-bold text-foreground">{etapaCultivo(l.etapa, l.edad_meses)}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Edad</p>
                  <p className="font-bold text-foreground">
                    {l.etapa === "PLANTADO" ? edadTexto(l.edad_meses) : "—"}
                  </p>
                </div>
                <div>
                  <p className="text-muted-foreground">Árboles</p>
                  <p className="font-bold text-foreground">{l.cantidad_arboles ?? "—"}</p>
                </div>
              </div>
              <p className="text-xs text-muted-foreground">
                {l.tareas_vencidas > 0 ? (
                  <span className="font-bold text-destructive">
                    {l.tareas_vencidas} tarea(s) vencida(s) ·{" "}
                  </span>
                ) : null}
                {l.tareas_pendientes} pendiente(s) · última actividad{" "}
                {l.ultima_actividad ? fechaRelativa(l.ultima_actividad).toLowerCase() : "sin registrar"}
              </p>
            </button>
          ))}
        </div>
      )}

      {formulario && (
        <FormularioLote
          lote={formulario.lote}
          onCerrar={() => setFormulario(null)}
          onGuardado={(l) => {
            mostrar(formulario.lote ? "Lote actualizado" : `«${l.nombre_lote}» registrado`);
            setFormulario(null);
            recargar();
          }}
        />
      )}
      {detalle && (
        <DetalleDeLote
          id={detalle}
          onCerrar={() => setDetalle(null)}
          onEditar={(l) => {
            setDetalle(null);
            setFormulario({ lote: l });
          }}
        />
      )}
    </div>
  );
}
