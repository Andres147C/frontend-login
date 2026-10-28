"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, KeyRound, Lock, Sprout } from "lucide-react";
import { EVENTO_PERFIL, leerUserData } from "@/services/auth";
import { MODULOS, hrefSeccion, seccionesVisibles } from "@/lib/modulos";

// El módulo se busca por `href` (y no se recibe por props) porque sus
// íconos son funciones y no pueden pasar de un Server a un Client Component.

/** Códigos de permiso del usuario; se actualiza cuando el layout refresca el perfil. */
function usePermisos() {
  const [codigos, setCodigos] = useState<Set<string> | null>(null);
  useEffect(() => {
    const leer = () => setCodigos(new Set(leerUserData().permisos.map((p) => p.codigo)));
    leer();
    window.addEventListener(EVENTO_PERFIL, leer);
    return () => window.removeEventListener(EVENTO_PERFIL, leer);
  }, []);
  return codigos;
}

function SinAcceso({ titulo }: { titulo: string }) {
  return (
    <div className="flex flex-col items-center gap-3 py-24 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
        <Lock size={26} />
      </div>
      <h1 className="text-lg font-black text-foreground">Sin acceso a {titulo}</h1>
      <p className="max-w-sm text-sm text-muted-foreground">
        No tienes el permiso para este apartado. Pídele a tu docente o al administrador que te lo
        asigne.
      </p>
    </div>
  );
}

/** Página de inicio de un módulo: tarjetas con los apartados que el usuario puede usar. */
export function ModuloInicio({ href }: { href: string }) {
  const modulo = MODULOS.find((m) => m.href === href)!;
  const codigos = usePermisos();
  if (!codigos) return null;

  const secciones = seccionesVisibles(modulo, codigos);
  if (secciones.length === 0) return <SinAcceso titulo={modulo.label} />;

  const { icon: Icon } = modulo;
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-sm">
          <Icon size={26} />
        </div>
        <div>
          <h1 className="text-2xl font-black tracking-tight text-foreground">{modulo.label}</h1>
          <p className="text-sm text-muted-foreground">{modulo.descripcion}</p>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {secciones.map((seccion) => {
          const { icon: IconSeccion } = seccion;
          return (
            <Link
              key={seccion.slug}
              href={hrefSeccion(modulo, seccion)}
              className="group flex flex-col gap-3 rounded-2xl border border-border bg-card p-5 transition-all hover:-translate-y-0.5 hover:border-leaf/40 hover:shadow-md"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-accent text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                <IconSeccion size={20} />
              </div>
              <div className="flex-1">
                <p className="font-bold text-foreground group-hover:text-primary">{seccion.label}</p>
                <p className="mt-1 text-xs text-muted-foreground">{seccion.descripcion}</p>
              </div>
              <span className="flex items-center gap-1 text-xs font-bold text-leaf">
                Abrir <ArrowRight size={14} className="transition-transform group-hover:translate-x-0.5" />
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}

/**
 * Apartado provisional de un módulo. Para reemplazarlo, crea la página real
 * en app/dashboard/<modulo>/<apartado>/page.tsx: tiene prioridad sobre la
 * ruta genérica [seccion].
 */
export function SeccionEnConstruccion({ href, slug }: { href: string; slug: string }) {
  const modulo = MODULOS.find((m) => m.href === href)!;
  const seccion = modulo.secciones.find((s) => s.slug === slug);
  const codigos = usePermisos();
  if (!codigos) return null;

  if (!seccion) {
    return (
      <p className="py-24 text-center text-sm font-semibold text-muted-foreground">
        Este apartado no existe en {modulo.label}.
      </p>
    );
  }
  if (!codigos.has(seccion.permiso)) return <SinAcceso titulo={seccion.label} />;

  const { icon: Icon } = seccion;
  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-sm">
            <Icon size={26} />
          </div>
          <div>
            <h1 className="text-2xl font-black tracking-tight text-foreground">{seccion.label}</h1>
            <p className="text-sm text-muted-foreground">{seccion.descripcion}</p>
          </div>
        </div>
      </div>

      <div className="flex flex-col items-center rounded-2xl border border-dashed border-border bg-card/60 p-12 text-center">
        <span className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-tertiary/10 text-tertiary">
          <Sprout size={26} />
        </span>
        <p className="text-base font-bold text-foreground">Este apartado está en desarrollo</p>
        <p className="mt-1 max-w-md text-sm text-muted-foreground">
          Responsable: {modulo.autor}. Se conectará a las tablas correspondientes de la
          base de datos <span className="font-bold text-foreground">guanabana3</span>.
        </p>
        <p className="mt-3 inline-flex items-center gap-1.5 rounded-md bg-muted px-2 py-1 text-[11px] font-bold text-muted-foreground">
          <KeyRound size={12} /> Permiso: {seccion.permiso}
        </p>
      </div>
    </div>
  );
}
