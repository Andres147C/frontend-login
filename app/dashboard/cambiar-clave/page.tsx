"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, KeyRound } from "lucide-react";
import { CambiarClaveForm } from "@/components/cambiar-clave-form";

export default function CambiarClavePage() {
  const [listo, setListo] = useState(false);

  return (
    <div className="mx-auto max-w-md space-y-6">
      <Link
        href="/dashboard/perfil"
        className="inline-flex items-center gap-2 text-xs font-semibold text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft size={14} /> Volver a mi perfil
      </Link>

      <div className="rounded-2xl border border-border bg-card p-8">
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <KeyRound size={22} />
          </div>
          <div>
            <h1 className="text-xl font-black tracking-tight text-foreground">
              Cambiar mi contraseña
            </h1>
            <p className="text-sm text-muted-foreground">
              Se cerrarán tus sesiones abiertas en otros dispositivos.
            </p>
          </div>
        </div>

        {listo ? (
          <div className="mt-6 flex items-center gap-2 rounded-md border border-success/30 bg-success/10 p-3 text-sm font-medium text-success">
            <CheckCircle2 size={16} /> Contraseña actualizada correctamente.
          </div>
        ) : (
          <CambiarClaveForm textoBoton="Actualizar contraseña" onCambiada={() => setListo(true)} />
        )}
      </div>
    </div>
  );
}
