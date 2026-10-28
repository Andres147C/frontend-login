"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Info, KeyRound } from "lucide-react";
import { AuthLayout, IconoTitulo } from "@/components/auth-layout";
import { CambiarClaveForm } from "@/components/cambiar-clave-form";

export default function PrimerIngresoPage() {
  const router = useRouter();

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) router.replace("/");
  }, [router]);

  return (
    <AuthLayout>
      <IconoTitulo>
        <KeyRound size={26} />
      </IconoTitulo>
      <p className="text-sm font-semibold text-leaf">¡Bienvenido a AgroGestión! 🌱</p>
      <h1 className="mt-1 text-3xl font-black tracking-tight text-foreground">
        Crea tu contraseña personal
      </h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Por seguridad, confirma que el correo es tuyo y define una nueva contraseña antes de
        continuar.
      </p>

      <div className="mt-5 flex gap-3 rounded-xl border border-leaf/20 bg-accent/70 p-3.5">
        <Info size={16} className="mt-0.5 shrink-0 text-leaf" />
        <p className="text-xs leading-relaxed text-foreground/80">
          Tu <span className="font-bold text-foreground">contraseña actual</span> es la temporal:
          tu número de cédula.
        </p>
      </div>

      <CambiarClaveForm
        textoBoton="Guardar y continuar"
        verificarCorreo
        onCambiada={() => router.replace("/dashboard")}
      />
    </AuthLayout>
  );
}
