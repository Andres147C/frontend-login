"use client";

import { useEffect, useMemo, useState } from "react";
import { Check, Search, X } from "lucide-react";
import { agro, CursoResumen, Estudiante } from "@/services/agronomia";
import { claseControl } from "./ui";
import { cn } from "@/lib/utils";

/**
 * Elige estudiantes: por curso (con «seleccionar todos») o buscándolos por
 * nombre, cédula o correo. `nombres` guarda cómo mostrar a los ya elegidos.
 */
export function SelectorEstudiantes({
  cursos,
  cursoId,
  onCurso,
  seleccion,
  onSeleccion,
  nombresIniciales = {},
  carreraId,
}: {
  cursos: CursoResumen[];
  cursoId: number | null;
  onCurso: (id: number | null) => void;
  seleccion: number[];
  onSeleccion: (ids: number[]) => void;
  nombresIniciales?: Record<number, string>;
  /** Limita la búsqueda a una carrera (inscripción en un curso). */
  carreraId?: number;
}) {
  const [cargados, setCargados] = useState<{ curso: number; lista: Estudiante[] } | null>(null);
  const [busqueda, setBusqueda] = useState("");
  const [encontrados, setEncontrados] = useState<{ texto: string; lista: Estudiante[] } | null>(null);
  const [nombres, setNombres] = useState<Record<number, string>>(nombresIniciales);

  const recordar = (lista: Estudiante[]) =>
    setNombres((n) => ({
      ...n,
      ...Object.fromEntries(lista.map((e) => [e.id, `${e.nombres} ${e.apellidos}`])),
    }));

  useEffect(() => {
    if (!cursoId) return;
    let vigente = true;
    agro
      .estudiantes({ curso_id: cursoId })
      .then((lista) => {
        if (!vigente) return;
        setCargados({ curso: cursoId, lista });
        recordar(lista);
      })
      .catch(() => vigente && setCargados({ curso: cursoId, lista: [] }));
    return () => {
      vigente = false;
    };
  }, [cursoId]);

  // Búsqueda con pausa para no consultar en cada tecla.
  useEffect(() => {
    const texto = busqueda.trim();
    if (texto.length < 2) return;
    let vigente = true;
    const t = setTimeout(() => {
      agro
        .estudiantes({ busqueda: texto, carrera_id: carreraId })
        .then((lista) => {
          if (!vigente) return;
          setEncontrados({ texto, lista });
          recordar(lista);
        })
        .catch(() => {});
    }, 300);
    return () => {
      vigente = false;
      clearTimeout(t);
    };
  }, [busqueda, carreraId]);

  const delCurso = cursoId && cargados?.curso === cursoId ? cargados.lista : [];
  const resultados = encontrados && encontrados.texto === busqueda.trim() ? encontrados.lista : [];
  const elegidos = useMemo(() => new Set(seleccion), [seleccion]);
  const alternar = (id: number) =>
    onSeleccion(elegidos.has(id) ? seleccion.filter((x) => x !== id) : [...seleccion, id]);
  const todosDelCurso = delCurso.length > 0 && delCurso.every((e) => elegidos.has(e.id));
  const alternarTodos = () =>
    onSeleccion(
      todosDelCurso
        ? seleccion.filter((id) => !delCurso.some((e) => e.id === id))
        : [...new Set([...seleccion, ...delCurso.map((e) => e.id)])],
    );

  return (
    <div className="space-y-3">
      <div className={`grid gap-3 ${cursos.length ? "sm:grid-cols-2" : ""}`}>
        {cursos.length > 0 && (
          <select
            className={claseControl}
            value={cursoId ?? ""}
            onChange={(e) => onCurso(e.target.value ? Number(e.target.value) : null)}
            aria-label="Curso"
          >
            <option value="">Sin curso (buscar estudiantes)</option>
            {cursos.map((c) => (
              <option key={c.id} value={c.id}>
                {c.nombre} {c.paralelo ? `«${c.paralelo}»` : ""} · {c.periodo} ({c.estudiantes})
              </option>
            ))}
          </select>
        )}
        <div className="relative">
          <Search
            size={15}
            className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted-foreground"
          />
          <input
            className={cn(claseControl, "pl-9")}
            placeholder="Buscar por nombre o cédula"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            aria-label="Buscar estudiante"
          />
        </div>
      </div>

      {resultados.length > 0 && (
        <ul className="custom-scrollbar max-h-40 overflow-y-auto rounded-lg border border-border">
          {resultados.map((e) => (
            <li key={e.id}>
              <button
                type="button"
                onClick={() => alternar(e.id)}
                className="flex w-full items-center gap-3 px-3 py-2 text-left text-sm transition-colors hover:bg-muted"
              >
                <Casilla marcada={elegidos.has(e.id)} />
                <span className="flex-1 truncate font-semibold">
                  {e.nombres} {e.apellidos}
                </span>
                <span className="text-xs text-muted-foreground">{e.carrera}</span>
              </button>
            </li>
          ))}
        </ul>
      )}

      {cursoId && (
        <div className="rounded-lg border border-border">
          <button
            type="button"
            onClick={alternarTodos}
            disabled={!delCurso.length}
            className="flex w-full items-center gap-3 border-b border-border bg-muted/40 px-3 py-2 text-left text-xs font-bold"
          >
            <Casilla marcada={todosDelCurso} />
            {delCurso.length
              ? `Seleccionar todo el curso (${delCurso.length})`
              : "El curso no tiene estudiantes inscritos"}
          </button>
          <ul className="custom-scrollbar max-h-48 overflow-y-auto">
            {delCurso.map((e) => (
              <li key={e.id}>
                <button
                  type="button"
                  onClick={() => alternar(e.id)}
                  className="flex w-full items-center gap-3 px-3 py-2 text-left text-sm transition-colors hover:bg-muted"
                >
                  <Casilla marcada={elegidos.has(e.id)} />
                  <span className="truncate">
                    {e.apellidos} {e.nombres}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {seleccion.length > 0 && (
        <div>
          <p className="mb-1.5 text-xs font-bold text-muted-foreground">{seleccion.length} seleccionado(s)</p>
          <div className="flex flex-wrap gap-1.5">
            {seleccion.map((id) => (
              <span
                key={id}
                className="flex items-center gap-1 rounded-full bg-primary/10 py-1 pr-1 pl-2.5 text-xs font-semibold text-primary"
              >
                {nombres[id] ?? `Estudiante ${id}`}
                <button
                  type="button"
                  onClick={() => alternar(id)}
                  aria-label={`Quitar a ${nombres[id] ?? id}`}
                  className="rounded-full p-0.5 hover:bg-primary/20"
                >
                  <X size={12} />
                </button>
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function Casilla({ marcada }: { marcada: boolean }) {
  return (
    <span
      aria-hidden
      className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors ${
        marcada ? "border-primary bg-primary text-primary-foreground" : "border-input bg-background"
      }`}
    >
      {marcada && <Check size={12} strokeWidth={3} />}
    </span>
  );
}
