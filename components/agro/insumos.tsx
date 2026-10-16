"use client";

import { FormEvent, useState } from "react";
import { ArrowDownToLine, History, Loader2, Package, Pencil, Plus, SlidersHorizontal } from "lucide-react";
import { agro, CategoriaInsumo, Insumo } from "@/services/agronomia";
import {
  Cargando,
  Campo,
  ErrorCarga,
  Modal,
  Vacio,
  claseBoton,
  claseBotonSecundario,
  claseControl,
  mensajeError,
  useAvisos,
  useCarga,
} from "./ui";

const CATEGORIAS: Record<CategoriaInsumo, string> = {
  FERTILIZANTE: "Fertilizante",
  ABONO: "Abono",
  PLAGUICIDA: "Plaguicida",
  AGUA: "Agua",
  SEMILLA: "Semilla",
  HERRAMIENTA: "Herramienta",
  OTRO: "Otro",
};

/** Estado del stock: sin stock, bajo el mínimo, no alcanza para la semana o bien. */
function estadoStock(i: Insumo) {
  if (i.stock_actual <= 0)
    return { texto: "Sin stock", clase: "bg-destructive/10 text-destructive", barra: "bg-destructive" };
  if (i.stock_minimo > 0 && i.stock_actual <= i.stock_minimo)
    return { texto: "Bajo el mínimo", clase: "bg-destructive/10 text-destructive", barra: "bg-destructive" };
  if (i.comprometido_7_dias > i.stock_actual)
    return {
      texto: "No alcanza esta semana",
      clase: "bg-warning/15 text-warning-foreground dark:text-warning",
      barra: "bg-warning",
    };
  return { texto: "Suficiente", clase: "bg-success/15 text-primary", barra: "bg-primary" };
}

function FormularioInsumo({
  insumo,
  onCerrar,
  onGuardado,
}: {
  insumo: Insumo | null;
  onCerrar: () => void;
  onGuardado: (m: string) => void;
}) {
  const [f, setF] = useState<
    Record<"nombre" | "categoria" | "unidad" | "stock_inicial" | "stock_minimo" | "estado", string>
  >({
    nombre: insumo?.nombre ?? "",
    categoria: insumo?.categoria ?? "FERTILIZANTE",
    unidad: insumo?.unidad ?? "kg",
    stock_inicial: "",
    stock_minimo: insumo?.stock_minimo?.toString() ?? "",
    estado: insumo?.estado ?? "ACTIVO",
  });
  const [error, setError] = useState<string | null>(null);
  const [guardando, setGuardando] = useState(false);

  const enviar = async (e: FormEvent) => {
    e.preventDefault();
    setGuardando(true);
    setError(null);
    try {
      const datos: Record<string, unknown> = {
        nombre: f.nombre,
        categoria: f.categoria,
        unidad: f.unidad,
        stock_minimo: f.stock_minimo ? Number(f.stock_minimo) : 0,
      };
      if (insumo) datos.estado = f.estado;
      else if (f.stock_inicial) datos.stock_inicial = Number(f.stock_inicial);
      await agro.guardarInsumo(datos, insumo?.id);
      onGuardado(insumo ? "Insumo actualizado" : `${f.nombre} registrado`);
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
      titulo={insumo ? `Editar ${insumo.nombre}` : "Nuevo insumo"}
      pie={
        <>
          <button type="button" onClick={onCerrar} className={claseBotonSecundario}>
            Cancelar
          </button>
          <button type="submit" form="form-insumo" disabled={guardando} className={claseBoton}>
            {guardando && <Loader2 size={16} className="animate-spin" />} Guardar
          </button>
        </>
      }
    >
      <form id="form-insumo" onSubmit={enviar} className="grid gap-3 sm:grid-cols-2">
        <Campo etiqueta="Nombre" className="sm:col-span-2">
          <input
            className={claseControl}
            value={f.nombre}
            onChange={(e) => setF({ ...f, nombre: e.target.value })}
            maxLength={100}
            required
            placeholder="Urea 46 %"
          />
        </Campo>
        <Campo etiqueta="Categoría">
          <select
            className={claseControl}
            value={f.categoria}
            onChange={(e) => setF({ ...f, categoria: e.target.value })}
          >
            {Object.entries(CATEGORIAS).map(([v, t]) => (
              <option key={v} value={v}>
                {t}
              </option>
            ))}
          </select>
        </Campo>
        <Campo etiqueta="Unidad" ayuda="kg, L, saco, unidad…">
          <input
            className={claseControl}
            value={f.unidad}
            onChange={(e) => setF({ ...f, unidad: e.target.value })}
            maxLength={20}
            required
          />
        </Campo>
        {!insumo && (
          <Campo etiqueta="Stock inicial">
            <input
              type="number"
              min={0}
              step="0.01"
              className={claseControl}
              value={f.stock_inicial}
              onChange={(e) => setF({ ...f, stock_inicial: e.target.value })}
            />
          </Campo>
        )}
        <Campo etiqueta="Stock mínimo" ayuda="Por debajo de este valor se genera una alerta">
          <input
            type="number"
            min={0}
            step="0.01"
            className={claseControl}
            value={f.stock_minimo}
            onChange={(e) => setF({ ...f, stock_minimo: e.target.value })}
          />
        </Campo>
        {insumo && (
          <Campo etiqueta="Estado">
            <select
              className={claseControl}
              value={f.estado}
              onChange={(e) => setF({ ...f, estado: e.target.value })}
            >
              <option value="ACTIVO">Activo</option>
              <option value="INACTIVO">Inactivo</option>
            </select>
          </Campo>
        )}
        {error && (
          <p
            role="alert"
            className="rounded-lg bg-destructive/10 px-3 py-2 text-sm font-semibold text-destructive sm:col-span-2"
          >
            {error}
          </p>
        )}
      </form>
    </Modal>
  );
}

function MovimientoModal({
  insumo,
  onCerrar,
  onGuardado,
}: {
  insumo: Insumo;
  onCerrar: () => void;
  onGuardado: (m: string) => void;
}) {
  const [tipo, setTipo] = useState<"ENTRADA" | "AJUSTE">("ENTRADA");
  const [cantidad, setCantidad] = useState("");
  const [observacion, setObservacion] = useState("");
  const { datos: historial } = useCarga(() => agro.movimientos(insumo.id), [insumo.id]);
  const [error, setError] = useState<string | null>(null);
  const [guardando, setGuardando] = useState(false);

  const enviar = async (e: FormEvent) => {
    e.preventDefault();
    setGuardando(true);
    setError(null);
    try {
      const r = await agro.movimiento(insumo.id, {
        tipo,
        cantidad: Number(cantidad),
        observacion: observacion.trim() || undefined,
      });
      onGuardado(`Stock de ${insumo.nombre}: ${r.stock_actual} ${insumo.unidad}`);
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
      titulo={insumo.nombre}
      subtitulo={`Stock actual: ${insumo.stock_actual} ${insumo.unidad}`}
      pie={
        <>
          <button type="button" onClick={onCerrar} className={claseBotonSecundario}>
            Cerrar
          </button>
          <button type="submit" form="form-mov" disabled={guardando || !cantidad} className={claseBoton}>
            {guardando && <Loader2 size={16} className="animate-spin" />} Registrar
          </button>
        </>
      }
    >
      <form id="form-mov" onSubmit={enviar} className="space-y-4">
        <div className="flex gap-2">
          {(
            [
              ["ENTRADA", "Entrada (compra)", <ArrowDownToLine key="e" size={16} />],
              ["AJUSTE", "Ajuste por conteo", <SlidersHorizontal key="a" size={16} />],
            ] as const
          ).map(([v, t, icono]) => (
            <button
              key={v}
              type="button"
              onClick={() => setTipo(v)}
              className={`flex flex-1 items-center justify-center gap-2 rounded-lg border px-3 py-2 text-sm font-bold transition-colors ${
                tipo === v
                  ? "border-primary bg-primary/10 text-primary"
                  : "border-border text-muted-foreground hover:bg-muted"
              }`}
            >
              {icono} {t}
            </button>
          ))}
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <Campo
            etiqueta={
              tipo === "ENTRADA"
                ? `Cantidad que ingresa (${insumo.unidad})`
                : `Stock contado (${insumo.unidad})`
            }
          >
            <input
              type="number"
              min={0}
              step="0.01"
              className={claseControl}
              value={cantidad}
              onChange={(e) => setCantidad(e.target.value)}
              required
            />
          </Campo>
          <Campo etiqueta="Observación">
            <input
              className={claseControl}
              value={observacion}
              onChange={(e) => setObservacion(e.target.value)}
              maxLength={500}
              placeholder={tipo === "ENTRADA" ? "Factura, proveedor…" : "Motivo del ajuste"}
            />
          </Campo>
        </div>
        {error && (
          <p
            role="alert"
            className="rounded-lg bg-destructive/10 px-3 py-2 text-sm font-semibold text-destructive"
          >
            {error}
          </p>
        )}
      </form>

      <div className="mt-6">
        <h3 className="mb-2 flex items-center gap-2 text-xs font-black text-muted-foreground uppercase">
          <History size={14} /> Movimientos
        </h3>
        {!historial ? (
          <Cargando />
        ) : historial.length === 0 ? (
          <p className="text-xs text-muted-foreground">Sin movimientos.</p>
        ) : (
          <ul className="custom-scrollbar max-h-56 divide-y divide-border overflow-y-auto rounded-lg border border-border text-xs">
            {historial.map((m) => (
              <li key={m.id} className="flex items-center gap-3 px-3 py-2">
                <span
                  className={`w-14 shrink-0 font-bold tabular-nums ${m.tipo === "SALIDA" ? "text-destructive" : m.tipo === "ENTRADA" ? "text-primary" : "text-muted-foreground"}`}
                >
                  {m.tipo === "SALIDA" ? "−" : m.tipo === "ENTRADA" ? "+" : "±"}
                  {m.cantidad}
                </span>
                <span className="min-w-0 flex-1 truncate">{m.observacion ?? m.tipo.toLowerCase()}</span>
                <span className="shrink-0 text-muted-foreground">
                  {new Date(m.fecha).toLocaleDateString("es-EC", { day: "numeric", month: "short" })} ·{" "}
                  {m.usuario ?? "—"}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </Modal>
  );
}

export function Insumos() {
  const { datos, error, cargando, recargar } = useCarga(agro.insumos);
  const [editar, setEditar] = useState<{ insumo: Insumo | null } | null>(null);
  const [movimiento, setMovimiento] = useState<Insumo | null>(null);
  const { mostrar, nodo } = useAvisos();

  if (error) return <ErrorCarga mensaje={error} onReintentar={recargar} />;
  if (cargando && !datos) return <Cargando />;
  const insumos = datos ?? [];
  const alerta = insumos.filter((i) => i.estado === "ACTIVO" && estadoStock(i).texto !== "Suficiente").length;

  const guardado = (m: string) => {
    mostrar(m);
    setEditar(null);
    setMovimiento(null);
    recargar();
  };

  return (
    <div className="space-y-4">
      {nodo}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-muted-foreground">
          {insumos.length} insumo(s)
          {alerta ? <span className="font-bold text-destructive"> · {alerta} requieren atención</span> : ""}
        </p>
        <button type="button" onClick={() => setEditar({ insumo: null })} className={claseBoton}>
          <Plus size={16} /> Nuevo insumo
        </button>
      </div>

      {insumos.length === 0 ? (
        <Vacio
          icono={<Package size={22} />}
          titulo="Sin insumos"
          texto="Registra fertilizantes, abonos, plaguicidas y demás recursos para planificar su consumo."
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-border bg-card">
          <div className="custom-scrollbar overflow-x-auto">
            <table className="w-full min-w-[720px] text-sm">
              <thead className="bg-muted/40 text-left text-[11px] font-bold text-muted-foreground uppercase">
                <tr>
                  <th className="px-4 py-3">Insumo</th>
                  <th className="px-4 py-3">Stock</th>
                  <th className="px-4 py-3 text-right">Planificado 7 días</th>
                  <th className="px-4 py-3 text-right">Usado este mes</th>
                  <th className="px-4 py-3">Estado</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {insumos.map((i) => {
                  const s = estadoStock(i);
                  const referencia = Math.max(i.stock_minimo * 3, i.comprometido_7_dias, i.stock_actual, 1);
                  return (
                    <tr key={i.id} className={i.estado === "INACTIVO" ? "opacity-50" : ""}>
                      <td className="px-4 py-3">
                        <p className="font-bold text-foreground">{i.nombre}</p>
                        <p className="text-xs text-muted-foreground">{CATEGORIAS[i.categoria]}</p>
                      </td>
                      <td className="w-48 px-4 py-3">
                        <p className="font-bold text-foreground tabular-nums">
                          {i.stock_actual}{" "}
                          <span className="font-normal text-muted-foreground">{i.unidad}</span>
                        </p>
                        <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-muted">
                          <div
                            className={`h-full rounded-full ${s.barra}`}
                            style={{ width: `${Math.min(100, (i.stock_actual / referencia) * 100)}%` }}
                          />
                        </div>
                        {i.stock_minimo > 0 && (
                          <p className="mt-0.5 text-[11px] text-muted-foreground">mínimo {i.stock_minimo}</p>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right tabular-nums">
                        {i.comprometido_7_dias} {i.unidad}
                      </td>
                      <td className="px-4 py-3 text-right tabular-nums">
                        {i.usado_mes} {i.unidad}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`rounded-md px-2 py-0.5 text-[11px] font-bold ${i.estado === "INACTIVO" ? "bg-muted text-muted-foreground" : s.clase}`}
                        >
                          {i.estado === "INACTIVO" ? "Inactivo" : s.texto}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => setMovimiento(i)}
                            className="rounded-lg px-2.5 py-1.5 text-xs font-bold text-primary transition-colors hover:bg-primary/10"
                          >
                            Stock
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditar({ insumo: i })}
                            aria-label={`Editar ${i.nombre}`}
                            className="rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                          >
                            <Pencil size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {editar && (
        <FormularioInsumo insumo={editar.insumo} onCerrar={() => setEditar(null)} onGuardado={guardado} />
      )}
      {movimiento && (
        <MovimientoModal insumo={movimiento} onCerrar={() => setMovimiento(null)} onGuardado={guardado} />
      )}
    </div>
  );
}
