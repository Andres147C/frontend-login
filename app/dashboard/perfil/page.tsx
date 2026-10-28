"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  User as UserIcon,
  ShieldCheck,
  Mail,
  IdCard,
  KeyRound,
  GraduationCap,
  CheckCircle2,
  ArrowRight,
} from "lucide-react";
import { UserData } from "@/types/auth";
import { EVENTO_PERFIL, leerUserData } from "@/services/auth";

export default function PerfilPage() {
  const [userData, setUserData] = useState<UserData | null>(null);

  useEffect(() => {
    // Se vuelve a leer cuando el layout trae el perfil actualizado del backend.
    const leer = () => setUserData(leerUserData());
    leer();
    window.addEventListener(EVENTO_PERFIL, leer);
    return () => window.removeEventListener(EVENTO_PERFIL, leer);
  }, []);

  if (!userData) return null;

  const rol = userData.rol.charAt(0) + userData.rol.slice(1).toLowerCase();
  const iniciales =
    `${userData.nombre.trim()[0] ?? ""}${userData.apellidos.trim()[0] ?? ""}`.toUpperCase() || "U";

  const datos = [
    { label: "Nombres y apellidos", value: `${userData.nombre} ${userData.apellidos}`, icon: UserIcon },
    { label: "Correo electrónico", value: userData.correo, icon: Mail },
    { label: "Cédula", value: userData.cedula, icon: IdCard },
    { label: "Rol", value: rol, icon: ShieldCheck },
    ...(userData.carrera
      ? [{ label: "Carrera", value: userData.carrera.nombre, icon: GraduationCap }]
      : []),
  ];

  const porModulo = userData.permisos.reduce<Record<string, string[]>>((acc, p) => {
    (acc[p.modulo] ??= []).push(p.nombre);
    return acc;
  }, {});

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {/* Cabecera */}
      <section className="overflow-hidden rounded-3xl border border-border bg-card shadow-sm">
        <div className="relative h-28 bg-marca">
          <div
            className="absolute inset-0 opacity-[0.08]"
            style={{
              backgroundImage: "radial-gradient(circle at 1px 1px, white 1px, transparent 0)",
              backgroundSize: "20px 20px",
            }}
            aria-hidden="true"
          />
        </div>
        <div className="flex flex-col gap-4 px-6 pb-6 sm:flex-row sm:items-end sm:px-8">
          <span className="relative z-10 -mt-12 flex h-24 w-24 shrink-0 items-center justify-center rounded-3xl bg-primary text-3xl font-black text-primary-foreground shadow-lg ring-4 ring-card">
            {iniciales}
          </span>
          <div className="min-w-0 flex-1">
            <h1 className="truncate text-2xl font-black tracking-tight text-foreground">
              {userData.nombre} {userData.apellidos}
            </h1>
            <p className="truncate text-sm text-muted-foreground">{userData.correo}</p>
          </div>
          <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-accent px-3 py-1.5 text-xs font-bold text-primary">
            <ShieldCheck size={14} />
            {rol}
            {userData.carrera ? ` · ${userData.carrera.nombre}` : ""}
          </span>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-[1fr_1fr]">
        {/* Datos */}
        <section className="rounded-2xl border border-border bg-card p-6">
          <h2 className="mb-4 text-sm font-black tracking-tight text-foreground">Información de la cuenta</h2>
          <dl className="space-y-4">
            {datos.map(({ label, value, icon: Icon }) => (
              <div key={label} className="flex items-center gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-accent text-primary">
                  <Icon size={17} />
                </span>
                <div className="min-w-0">
                  <dt className="text-xs font-medium text-muted-foreground">{label}</dt>
                  <dd className="truncate text-sm font-semibold text-foreground">{value || "—"}</dd>
                </div>
              </div>
            ))}
          </dl>

          <Link
            href="/dashboard/cambiar-clave"
            className="group mt-6 flex items-center gap-3 rounded-xl border border-border px-4 py-3 text-sm font-bold text-foreground transition-all hover:border-leaf/40 hover:bg-accent"
          >
            <KeyRound size={16} className="text-primary" />
            <span className="flex-1">Cambiar mi contraseña</span>
            <ArrowRight size={15} className="text-muted-foreground transition-transform group-hover:translate-x-0.5" />
          </Link>
        </section>

        {/* Permisos */}
        <section className="rounded-2xl border border-border bg-card p-6">
          <h2 className="mb-4 text-sm font-black tracking-tight text-foreground">Mis permisos</h2>
          {Object.keys(porModulo).length === 0 ? (
            <p className="text-sm text-muted-foreground">Aún no tienes permisos asignados.</p>
          ) : (
            <div className="space-y-5">
              {Object.entries(porModulo).map(([modulo, nombres]) => (
                <div key={modulo}>
                  <p className="mb-2 text-xs font-bold tracking-wide text-leaf uppercase">{modulo}</p>
                  <ul className="flex flex-wrap gap-2">
                    {nombres.map((n) => (
                      <li
                        key={n}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-muted/50 px-2.5 py-1.5 text-xs font-medium text-foreground"
                      >
                        <CheckCircle2 size={13} className="shrink-0 text-success" />
                        {n}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
