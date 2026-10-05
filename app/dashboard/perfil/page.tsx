"use client";

import { useEffect, useState } from "react";
import {
  User as UserIcon,
  ShieldCheck,
  Mail,
  IdCard,
  KeyRound,
  GraduationCap,
  CheckCircle2,
} from "lucide-react";
import { UserData } from "@/types/auth";
import Link from "next/link";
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

  const datos = [
    { label: "Nombres y apellidos", value: `${userData.nombre} ${userData.apellidos}`, icon: UserIcon },
    { label: "Correo electrónico", value: userData.correo, icon: Mail },
    { label: "Cédula", value: userData.cedula, icon: IdCard },
    { label: "Rol", value: userData.rol, icon: ShieldCheck },
    ...(userData.carrera
      ? [{ label: "Carrera", value: userData.carrera.nombre, icon: GraduationCap }]
      : []),
  ];

  const porModulo = userData.permisos.reduce<Record<string, string[]>>((acc, p) => {
    (acc[p.modulo] ??= []).push(p.nombre);
    return acc;
  }, {});

  return (
    <div className="mx-auto max-w-2xl space-y-8">
      <div className="flex items-center gap-4">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          <UserIcon size={30} />
        </div>
        <div>
          <h1 className="text-2xl font-black tracking-tight text-foreground">Mi perfil</h1>
          <p className="text-sm text-muted-foreground">Información de tu cuenta</p>
        </div>
      </div>

      <div className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card">
        {datos.map(({ label, value, icon: Icon }) => (
          <div key={label} className="flex items-center gap-4 px-6 py-4">
            <Icon size={18} className="shrink-0 text-primary" />
            <div>
              <p className="text-xs font-bold text-muted-foreground uppercase">{label}</p>
              <p className="text-sm font-semibold text-foreground">{value || "—"}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="rounded-2xl border border-border bg-card p-6">
        <p className="mb-4 text-xs font-bold tracking-wide text-muted-foreground uppercase">
          Mis permisos
        </p>
        {Object.keys(porModulo).length === 0 ? (
          <p className="text-sm text-muted-foreground">Aún no tienes permisos asignados.</p>
        ) : (
          <div className="space-y-4">
            {Object.entries(porModulo).map(([modulo, nombres]) => (
              <div key={modulo}>
                <p className="mb-1.5 text-sm font-black text-foreground">{modulo}</p>
                <ul className="space-y-1">
                  {nombres.map((n) => (
                    <li key={n} className="flex items-center gap-2 text-sm text-muted-foreground">
                      <CheckCircle2 size={14} className="shrink-0 text-success" />
                      {n}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}
      </div>

      <Link
        href="/dashboard/cambiar-clave"
        className="flex items-center justify-center gap-2 rounded-xl border border-border bg-card px-6 py-3.5 text-sm font-bold text-foreground transition-all hover:bg-accent"
      >
        <KeyRound size={16} />
        Cambiar mi contraseña
      </Link>
    </div>
  );
}
