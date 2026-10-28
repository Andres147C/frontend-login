"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { KeyRound } from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";
import { CambiarClaveForm } from "@/components/cambiar-clave-form";

export default function PrimerIngresoPage() {
  const router = useRouter();

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) router.replace("/");
  }, [router]);

  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-background px-4 py-10">
      <div className="absolute top-6 right-6 z-20">
        <ThemeToggle />
      </div>

      <section className="relative z-10 w-full max-w-md rounded-xl border border-border bg-card p-10 shadow-2xl">
        <div className="mb-6 flex justify-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-lg bg-accent text-primary">
            <KeyRound size={30} />
          </div>
        </div>
        <h1 className="text-center text-2xl font-black tracking-tight text-primary">
          Actualiza tu contraseña
        </h1>
        <p className="mt-2 text-center text-sm text-muted-foreground">
          Por seguridad, confirma que el correo es tuyo y define una nueva contraseña antes de
          continuar. Tu contraseña actual es la temporal (tu número de cédula).
        </p>

        <CambiarClaveForm
          textoBoton="Guardar y continuar"
          verificarCorreo
          onCambiada={() => router.replace("/dashboard")}
        />
      </section>
    </main>
  );
}
