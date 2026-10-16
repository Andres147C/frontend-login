"use client";

import { FormEvent, useState } from "react";
import { GraduationCap, Loader2, Pencil, Plus, Users } from "lucide-react";
import { agro, Curso } from "@/services/agronomia";
import { SelectorEstudiantes } from "./selector-estudiantes";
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

/** Periodo académico actual (AAAA-1 de abril a septiembre, AAAA-2 el resto). */
const periodoActual = () => {
  const d = new Date();
  return `${d.getFullYear()}-${d.getMonth() >= 3 && d.getMonth() <= 8 ? 1 : 2}`;
};

function FormularioCurso({
  curso,
  carreras,
  onCerrar,
  onGuardado,
}: {
  curso: Curso | null;
  carreras: { id: number; nombre: string }[];
  onCerrar: () => void;
  onGuardado: (m: string) => void;
}) {
  const [f, setF] = useState({
    nombre: curso?.nombre ?? "",
    carrera_id: curso?.carrera_id?.toString() ?? carreras[0]?.id.toString() ?? "",
    periodo: curso?.periodo ?? periodoActual(),
    semestre: curso?.semestre?.toString() ?? "",
    paralelo: curso?.paralelo ?? "",
    activo: curso?.activo ?? true,
  });
  const [error, setError] = useState<string | null>(null);
  const [guardando, setGuardando] = useState(false);

  const enviar = async (e: FormEvent) => {
    e.preventDefault();
    setGuardando(true);
    setError(null);
    try {
      await agro.guardarCurso(
        {
          nombre: f.nombre,
          carrera_id: Number(f.carrera_id),
          periodo: f.periodo,
          semestre: f.semestre ? Number(f.semestre) : undefined,
          paralelo: f.paralelo,
          ...(curso ? { activo: f.activo } : {}),
        },
        curso?.id,
      );
      onGuardado(curso ? "Curso actualizado" : `Curso ${f.nombre} creado`);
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
      titulo={curso ? "Editar curso" : "Nuevo curso"}
      pie={
        <>
          <button type="button" onClick={onCerrar} className={claseBotonSecundario}>
            Cancelar
          </button>
          <button type="submit" form="form-curso" disabled={guardando} className={claseBoton}>
            {guardando && <Loader2 size={16} className="animate-spin" />} Guardar
          </button>
        </>
      }
    >
      <form id="form-curso" onSubmit={enviar} className="grid gap-3 sm:grid-cols-2">
        <Campo etiqueta="Nombre" className="sm:col-span-2">
          <input
            className={claseControl}
            value={f.nombre}
            onChange={(e) => setF({ ...f, nombre: e.target.value })}
            maxLength={100}
            required
            placeholder="Fruticultura"
          />
        </Campo>
        <Campo etiqueta="Carrera">
          <select
            className={claseControl}
            value={f.carrera_id}
            onChange={(e) => setF({ ...f, carrera_id: e.target.value })}
            required
          >
            {carreras.map((c) => (
              <option key={c.id} value={c.id}>
                {c.nombre}
              </option>
            ))}
          </select>
        </Campo>
        <Campo etiqueta="Periodo" ayuda="Ej.: 2026-2">
          <input
            className={claseControl}
            value={f.periodo}
            onChange={(e) => setF({ ...f, periodo: e.target.value })}
            pattern="\d{4}-(1|2)"
            required
          />
        </Campo>
        <Campo etiqueta="Semestre">
          <input
            type="number"
            min={1}
            max={12}
            className={claseControl}
            value={f.semestre}
            onChange={(e) => setF({ ...f, semestre: e.target.value })}
          />
        </Campo>
        <Campo etiqueta="Paralelo">
          <input
            className={claseControl}
            value={f.paralelo}
            onChange={(e) => setF({ ...f, paralelo: e.target.value.toUpperCase() })}
            maxLength={5}
            placeholder="A"
          />
        </Campo>
        {curso && (
          <label className="flex items-center gap-2 text-sm sm:col-span-2">
            <input
              type="checkbox"
              className="accent-primary"
              checked={f.activo}
              onChange={(e) => setF({ ...f, activo: e.target.checked })}
            />
            Curso activo (los inactivos no aparecen al planificar)
          </label>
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

function Inscritos({
  curso,
  onCerrar,
  onGuardado,
}: {
  curso: Curso;
  onCerrar: () => void;
  onGuardado: (m: string) => void;
}) {
  const inscritos = useCarga(() => agro.inscritos(curso.id), [curso.id]);
  // null = aún no se toca la lista: se muestran los inscritos actuales.
  const [cambios, setCambios] = useState<number[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [guardando, setGuardando] = useState(false);
  const seleccion = cambios ?? inscritos.datos?.map((e) => e.id) ?? null;
  const nombres = Object.fromEntries(
    (inscritos.datos ?? []).map((e) => [e.id, `${e.nombres} ${e.apellidos}`]),
  );

  const guardar = async () => {
    if (!seleccion) return;
    setGuardando(true);
    setError(null);
    try {
      const r = await agro.inscribir(curso.id, seleccion);
      onGuardado(`${r.length} estudiante(s) inscritos en ${curso.nombre}`);
    } catch (e) {
      setError(mensajeError(e));
    } finally {
      setGuardando(false);
    }
  };

  return (
    <Modal
      abierto
      onCerrar={onCerrar}
      titulo={`Estudiantes de ${curso.nombre}`}
      subtitulo={`${curso.carrera} · ${curso.periodo}${curso.paralelo ? ` · paralelo ${curso.paralelo}` : ""}. Solo estudiantes activos de la carrera.`}
      pie={
        <>
          <button type="button" onClick={onCerrar} className={claseBotonSecundario}>
            Cancelar
          </button>
          <button type="button" onClick={guardar} disabled={guardando || !seleccion} className={claseBoton}>
            {guardando && <Loader2 size={16} className="animate-spin" />} Guardar
          </button>
        </>
      }
    >
      {!seleccion ? (
        inscritos.error ? (
          <p className="text-sm text-destructive">{inscritos.error}</p>
        ) : (
          <Cargando />
        )
      ) : (
        <div className="space-y-3">
          <SelectorEstudiantes
            cursos={[]}
            cursoId={null}
            onCurso={() => {}}
            seleccion={seleccion}
            onSeleccion={setCambios}
            nombresIniciales={nombres}
            carreraId={curso.carrera_id}
          />
          {error && (
            <p
              role="alert"
              className="rounded-lg bg-destructive/10 px-3 py-2 text-sm font-semibold text-destructive"
            >
              {error}
            </p>
          )}
        </div>
      )}
    </Modal>
  );
}

export function Cursos() {
  const { datos, error, cargando, recargar } = useCarga(() => Promise.all([agro.cursos(), agro.carreras()]));
  const [editar, setEditar] = useState<{ curso: Curso | null } | null>(null);
  const [inscritos, setInscritos] = useState<Curso | null>(null);
  const { mostrar, nodo } = useAvisos();

  if (error) return <ErrorCarga mensaje={error} onReintentar={recargar} />;
  if (cargando && !datos) return <Cargando />;
  const [cursos, carreras] = datos ?? [[], []];

  const guardado = (m: string) => {
    mostrar(m);
    setEditar(null);
    setInscritos(null);
    recargar();
  };

  return (
    <div className="space-y-4">
      {nodo}
      <div className="flex justify-end">
        <button type="button" onClick={() => setEditar({ curso: null })} className={claseBoton}>
          <Plus size={16} /> Nuevo curso
        </button>
      </div>
      {cursos.length === 0 ? (
        <Vacio
          icono={<GraduationCap size={22} />}
          titulo="Sin cursos"
          texto="Crea tus cursos e inscribe a los estudiantes para asignarles actividades en grupo."
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {cursos.map((c) => (
            <div
              key={c.id}
              className={`flex flex-col gap-3 rounded-2xl border border-border bg-card p-5 shadow-sm ${c.activo ? "" : "opacity-60"}`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="truncate font-bold text-foreground">
                    {c.nombre} {c.paralelo && <span className="text-muted-foreground">«{c.paralelo}»</span>}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {c.carrera} · {c.periodo}
                    {c.semestre ? ` · ${c.semestre}.º semestre` : ""}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setEditar({ curso: c })}
                  aria-label={`Editar ${c.nombre}`}
                  className="rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                >
                  <Pencil size={15} />
                </button>
              </div>
              <p className="text-xs text-muted-foreground">
                Docente: {c.docente}
                {c.activo ? "" : " · inactivo"}
              </p>
              <button
                type="button"
                onClick={() => setInscritos(c)}
                className={`${claseBotonSecundario} mt-auto`}
              >
                <Users size={16} /> {c.estudiantes} estudiante(s)
              </button>
            </div>
          ))}
        </div>
      )}
      {editar && (
        <FormularioCurso
          curso={editar.curso}
          carreras={carreras}
          onCerrar={() => setEditar(null)}
          onGuardado={guardado}
        />
      )}
      {inscritos && (
        <Inscritos
          key={inscritos.id}
          curso={inscritos}
          onCerrar={() => setInscritos(null)}
          onGuardado={guardado}
        />
      )}
    </div>
  );
}
