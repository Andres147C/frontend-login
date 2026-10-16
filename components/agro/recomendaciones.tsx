"use client";

import { FormEvent, useState } from "react";
import { Info, Lightbulb, Loader2, Pencil, Plus } from "lucide-react";
import { agro, Prioridad, Recomendacion, TipoActividad } from "@/services/agronomia";
import { MESES, MESES_CORTOS, edadTexto } from "@/lib/fechas";
import {
  Cargando,
  Campo,
  ErrorCarga,
  Modal,
  PuntoColor,
  claseBoton,
  claseBotonSecundario,
  claseControl,
  mensajeError,
  useAvisos,
  useCarga,
} from "./ui";
import { cn } from "@/lib/utils";

const PRIORIDAD: Record<Prioridad, string> = {
  ALTA: "bg-destructive/10 text-destructive",
  MEDIA: "bg-warning/15 text-warning-foreground dark:text-warning",
  BAJA: "bg-muted text-muted-foreground",
};

const textoEdad = (r: Recomendacion) => {
  if (r.etapa_lote === "PREPARACION_TERRENO") return "Terreno en preparación";
  if (r.edad_max_meses === null) return `Desde ${edadTexto(r.edad_min_meses)}`;
  if (r.edad_min_meses === 0) return `Hasta ${edadTexto(r.edad_max_meses)}`;
  return `${edadTexto(r.edad_min_meses)} a ${edadTexto(r.edad_max_meses)}`;
};

/** Meses del año en que aplica la regla (puede cruzar diciembre → enero). */
function BarraMeses({ inicio, fin }: { inicio: number; fin: number }) {
  const activo = (m: number) => (inicio <= fin ? m >= inicio && m <= fin : m >= inicio || m <= fin);
  return (
    <div className="flex gap-0.5" aria-label={`De ${MESES[inicio - 1]} a ${MESES[fin - 1]}`}>
      {MESES_CORTOS.map((m, i) => (
        <span
          key={m}
          title={MESES[i]}
          className={`flex h-5 w-5 items-center justify-center rounded text-[9px] font-bold uppercase ${
            activo(i + 1) ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground/60"
          }`}
        >
          {m[0]}
        </span>
      ))}
    </div>
  );
}

function FormularioRegla({
  regla,
  tipos,
  onCerrar,
  onGuardado,
}: {
  regla: Recomendacion | null;
  tipos: TipoActividad[];
  onCerrar: () => void;
  onGuardado: (m: string) => void;
}) {
  const [f, setF] = useState({
    titulo: regla?.titulo ?? "",
    descripcion: regla?.descripcion ?? "",
    tipo_tarea_id: regla ? String(regla.tipo_tarea_id) : "",
    etapa_lote: regla?.etapa_lote ?? "PLANTADO",
    edad_min_meses: regla ? String(regla.edad_min_meses) : "0",
    edad_max_meses: regla?.edad_max_meses?.toString() ?? "",
    mes_inicio: regla ? String(regla.mes_inicio) : "1",
    mes_fin: regla ? String(regla.mes_fin) : "12",
    frecuencia_dias: regla?.frecuencia_dias?.toString() ?? "",
    prioridad: regla?.prioridad ?? "MEDIA",
    fuente: regla?.fuente ?? "",
    activo: regla?.activo ?? true,
  });
  const [error, setError] = useState<string | null>(null);
  const [guardando, setGuardando] = useState(false);

  const campo =
    (k: keyof typeof f) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
      setF({ ...f, [k]: e.target.value });

  const enviar = async (e: FormEvent) => {
    e.preventDefault();
    setGuardando(true);
    setError(null);
    try {
      await agro.guardarRecomendacion(
        {
          titulo: f.titulo,
          descripcion: f.descripcion,
          tipo_tarea_id: Number(f.tipo_tarea_id),
          etapa_lote: f.etapa_lote,
          edad_min_meses: Number(f.edad_min_meses || 0),
          edad_max_meses: f.edad_max_meses ? Number(f.edad_max_meses) : undefined,
          mes_inicio: Number(f.mes_inicio),
          mes_fin: Number(f.mes_fin),
          frecuencia_dias: f.frecuencia_dias ? Number(f.frecuencia_dias) : undefined,
          prioridad: f.prioridad,
          fuente: f.fuente,
          activo: f.activo,
        },
        regla?.id,
      );
      onGuardado(regla ? "Recomendación actualizada" : "Recomendación creada");
    } catch (err) {
      setError(mensajeError(err));
    } finally {
      setGuardando(false);
    }
  };

  const plantado = f.etapa_lote === "PLANTADO";
  return (
    <Modal
      abierto
      onCerrar={onCerrar}
      titulo={regla ? "Editar recomendación" : "Nueva recomendación"}
      subtitulo="El calendario la sugerirá a cada lote que cumpla la etapa, la edad y el mes"
      ancho="max-w-2xl"
      pie={
        <>
          <button type="button" onClick={onCerrar} className={claseBotonSecundario}>
            Cancelar
          </button>
          <button type="submit" form="form-regla" disabled={guardando} className={claseBoton}>
            {guardando && <Loader2 size={16} className="animate-spin" />} Guardar
          </button>
        </>
      }
    >
      <form id="form-regla" onSubmit={enviar} className="grid gap-3 sm:grid-cols-6">
        <Campo etiqueta="Título" className="sm:col-span-4">
          <input
            className={claseControl}
            value={f.titulo}
            onChange={campo("titulo")}
            maxLength={150}
            required
          />
        </Campo>
        <Campo etiqueta="Actividad" className="sm:col-span-2">
          <select className={claseControl} value={f.tipo_tarea_id} onChange={campo("tipo_tarea_id")} required>
            <option value="">Seleccione…</option>
            {tipos.map((t) => (
              <option key={t.id} value={t.id}>
                {t.nombre}
              </option>
            ))}
          </select>
        </Campo>
        <Campo etiqueta="Descripción (lo que verá el docente)" className="sm:col-span-6">
          <textarea
            className={cn(claseControl, "h-20 resize-none py-2")}
            value={f.descripcion}
            onChange={campo("descripcion")}
            maxLength={2000}
            required
          />
        </Campo>
        <Campo etiqueta="Aplica a" className="sm:col-span-2">
          <select className={claseControl} value={f.etapa_lote} onChange={campo("etapa_lote")}>
            <option value="PLANTADO">Lotes plantados</option>
            <option value="PREPARACION_TERRENO">Terreno en preparación</option>
          </select>
        </Campo>
        <Campo etiqueta="Edad desde (meses)" className="sm:col-span-2">
          <input
            type="number"
            min={0}
            className={claseControl}
            value={f.edad_min_meses}
            onChange={campo("edad_min_meses")}
            disabled={!plantado}
          />
        </Campo>
        <Campo etiqueta="Edad hasta (meses)" ayuda="Vacío = sin límite" className="sm:col-span-2">
          <input
            type="number"
            min={0}
            className={claseControl}
            value={f.edad_max_meses}
            onChange={campo("edad_max_meses")}
            disabled={!plantado}
          />
        </Campo>
        <Campo etiqueta="Desde el mes" className="sm:col-span-2">
          <select className={claseControl} value={f.mes_inicio} onChange={campo("mes_inicio")}>
            {MESES.map((m, i) => (
              <option key={m} value={i + 1}>
                {m}
              </option>
            ))}
          </select>
        </Campo>
        <Campo etiqueta="Hasta el mes" className="sm:col-span-2">
          <select className={claseControl} value={f.mes_fin} onChange={campo("mes_fin")}>
            {MESES.map((m, i) => (
              <option key={m} value={i + 1}>
                {m}
              </option>
            ))}
          </select>
        </Campo>
        <Campo etiqueta="Repetir cada (días)" ayuda="Vacío = una vez al mes" className="sm:col-span-2">
          <input
            type="number"
            min={1}
            max={365}
            className={claseControl}
            value={f.frecuencia_dias}
            onChange={campo("frecuencia_dias")}
          />
        </Campo>
        <Campo etiqueta="Prioridad" className="sm:col-span-2">
          <select className={claseControl} value={f.prioridad} onChange={campo("prioridad")}>
            <option value="ALTA">Alta (aparece en las alertas)</option>
            <option value="MEDIA">Media</option>
            <option value="BAJA">Baja</option>
          </select>
        </Campo>
        <Campo
          etiqueta="Fuente técnica"
          ayuda="Manual, guía INIAP, ingeniero que la validó…"
          className="sm:col-span-4"
        >
          <input className={claseControl} value={f.fuente} onChange={campo("fuente")} maxLength={200} />
        </Campo>
        <label className="flex items-center gap-2 text-sm sm:col-span-6">
          <input
            type="checkbox"
            className="accent-primary"
            checked={f.activo}
            onChange={(e) => setF({ ...f, activo: e.target.checked })}
          />
          Activa (si se desactiva, deja de sugerirse)
        </label>
        {error && (
          <p
            role="alert"
            className="rounded-lg bg-destructive/10 px-3 py-2 text-sm font-semibold text-destructive sm:col-span-6"
          >
            {error}
          </p>
        )}
      </form>
    </Modal>
  );
}

export function Recomendaciones() {
  const { datos, error, cargando, recargar } = useCarga(() =>
    Promise.all([agro.recomendaciones(), agro.catalogos()]),
  );
  const [editar, setEditar] = useState<{ regla: Recomendacion | null } | null>(null);
  const { mostrar, nodo } = useAvisos();

  if (error) return <ErrorCarga mensaje={error} onReintentar={recargar} />;
  if (cargando && !datos) return <Cargando />;
  const [reglas, catalogos] = datos!;
  const sinValidar = reglas.filter(
    (r) => r.activo && (!r.fuente || /pendiente de validaci/i.test(r.fuente)),
  ).length;

  return (
    <div className="space-y-4">
      {nodo}
      {sinValidar > 0 && (
        <p className="flex items-start gap-2 rounded-xl border border-warning/30 bg-warning/10 px-4 py-3 text-sm text-foreground">
          <Info size={16} className="mt-0.5 shrink-0 text-warning-foreground dark:text-warning" />
          <span>
            <span className="font-bold">{sinValidar} recomendación(es) sin validar.</span> Son ejemplos
            iniciales: un ingeniero agrónomo o el tutor debe revisar las edades, los meses y las frecuencias y
            registrar la fuente.
          </span>
        </p>
      )}
      <div className="flex justify-end">
        <button type="button" onClick={() => setEditar({ regla: null })} className={claseBoton}>
          <Plus size={16} /> Nueva recomendación
        </button>
      </div>
      <div className="overflow-hidden rounded-2xl border border-border bg-card">
        <div className="custom-scrollbar overflow-x-auto">
          <table className="w-full min-w-[820px] text-sm">
            <thead className="bg-muted/40 text-left text-[11px] font-bold text-muted-foreground uppercase">
              <tr>
                <th className="px-4 py-3">Recomendación</th>
                <th className="px-4 py-3">Edad del cultivo</th>
                <th className="px-4 py-3">Meses</th>
                <th className="px-4 py-3">Frecuencia</th>
                <th className="px-4 py-3">Prioridad</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {reglas.map((r) => (
                <tr key={r.id} className={r.activo ? "" : "opacity-50"}>
                  <td className="max-w-xs px-4 py-3">
                    <p className="flex items-center gap-2 font-bold text-foreground">
                      <PuntoColor color={r.color} /> <span className="truncate">{r.titulo}</span>
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {r.tipo}
                      {r.activo ? "" : " · inactiva"}
                    </p>
                  </td>
                  <td className="px-4 py-3 text-xs">{textoEdad(r)}</td>
                  <td className="px-4 py-3">
                    <BarraMeses inicio={r.mes_inicio} fin={r.mes_fin} />
                  </td>
                  <td className="px-4 py-3 text-xs">
                    {r.frecuencia_dias ? `Cada ${r.frecuencia_dias} días` : "Una vez al mes"}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-md px-2 py-0.5 text-[11px] font-bold ${PRIORIDAD[r.prioridad]}`}
                    >
                      {r.prioridad.toLowerCase()}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => setEditar({ regla: r })}
                      aria-label={`Editar ${r.titulo}`}
                      className="rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                    >
                      <Pencil size={15} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      {reglas.length === 0 && (
        <p className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
          <Lightbulb size={14} /> Aún no hay recomendaciones.
        </p>
      )}
      {editar && (
        <FormularioRegla
          regla={editar.regla}
          tipos={catalogos.tipos}
          onCerrar={() => setEditar(null)}
          onGuardado={(m) => {
            mostrar(m);
            setEditar(null);
            recargar();
          }}
        />
      )}
    </div>
  );
}
