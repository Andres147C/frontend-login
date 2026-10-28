"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, CircleCheckBig, KeyRound } from "lucide-react";
import { CambiarClaveForm } from "@/components/cambiar-clave-form";

export default function CambiarClavePage() {
  const [listo, setListo] = useState(false);

  return (
    <div className="mx-auto max-w-lg space-y-5">
      <Link
        href="/dashboard/perfil"
        className="inline-flex items-center gap-2 text-sm font-semibold text-muted-foreground transition-colors hover:text-primary"
      >
        <ArrowLeft size={16} /> Volver a mi perfil
      </Link>

      <div className="rounded-3xl border border-border bg-card p-7 shadow-sm sm:p-9">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-sm">
            <KeyRound size={24} />
          </div>
          <div>
            <h1 className="text-xl font-black tracking-tight text-foreground">Cambiar mi contraseña</h1>
            <p className="text-sm text-muted-foreground">
              Se cerrarán tus sesiones abiertas en otros dispositivos.
            </p>
          </div>
        </div>

        {listo ? (
          <div className="animate-in fade-in zoom-in-95 mt-7 flex items-center gap-3 rounded-xl border border-success/30 bg-success/10 p-4 text-sm font-semibold text-success duration-300">
            <CircleCheckBig size={20} className="shrink-0" /> Contraseña actualizada correctamente.
          </div>
        ) : (
          <CambiarClaveForm textoBoton="Actualizar contraseña" onCambiada={() => setListo(true)} />
        )}
      </div>
    </div>
  );
}
