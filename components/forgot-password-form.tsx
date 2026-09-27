"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Mail, CheckCircle2, Loader2, AlertCircle, X } from "lucide-react";
import { solicitarRecuperacion } from "@/services/auth";
import { ThemeToggle } from "@/components/theme-toggle";

export default function ForgotPasswordForm() {
  const [correo, setCorreo] = useState("");
  const [loading, setLoading] = useState(false);
  const [enviado, setEnviado] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!error) return;
    const timer = setTimeout(() => setError(""), 8000);
    return () => clearTimeout(timer);
  }, [error]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const ok = await solicitarRecuperacion(correo);
      if (ok) {
        setEnviado(true);
      } else {
        setError("No pudimos procesar tu solicitud. Intenta nuevamente.");
      }
    } catch {
      setError("Ocurrió un error inesperado de conexión.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-background px-4 py-10">
      <div className="pointer-events-none fixed top-6 right-6 z-[100] w-full max-w-sm">
        {error && (
          <div className="animate-toast-in pointer-events-auto relative overflow-hidden rounded-lg border border-destructive/20 bg-card p-4 shadow-xl">
            <div className="flex items-start gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-destructive/10 text-destructive">
                <AlertCircle size={18} />
              </div>
              <div className="flex-1 pt-0.5">
                <p className="text-sm font-medium text-foreground">{error}</p>
              </div>
              <button onClick={() => setError("")} className="text-muted-foreground hover:text-foreground">
                <X size={16} />
              </button>
            </div>
          </div>
        )}
      </div>

      <div
        className="pointer-events-none absolute -top-24 -left-24 h-72 w-72 rounded-full bg-primary/10 blur-3xl"
        aria-hidden="true"
      />

      <div className="absolute top-6 right-6 z-20">
        <ThemeToggle />
      </div>

      <section className="relative z-10 w-full max-w-md rounded-xl border border-border bg-card p-10 shadow-2xl">
        {!enviado ? (
          <>
            <div className="mb-6 flex justify-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-lg bg-accent text-primary">
                <Mail size={30} />
              </div>
            </div>
            <h1 className="text-center text-2xl font-black tracking-tight text-primary">
              Recuperar contraseña
            </h1>
            <p className="mt-2 text-center text-sm text-muted-foreground">
              Ingresa tu correo electrónico y te enviaremos un enlace para restablecer tu
              contraseña.
            </p>

            <form onSubmit={handleSubmit} className="mt-8 space-y-5">
              <div className="space-y-1.5">
                <label htmlFor="correo" className="text-xs font-bold text-foreground">
                  Correo electrónico
                </label>
                <input
                  id="correo"
                  type="email"
                  required
                  value={correo}
                  onChange={(e) => setCorreo(e.target.value)}
                  placeholder="usuario@ejemplo.com"
                  className="w-full rounded-md border border-input bg-background px-4 py-3 text-sm font-medium text-foreground outline-none transition-all placeholder:text-muted-foreground focus:border-primary focus:ring-4 focus:ring-primary/10"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-md bg-primary py-3.5 text-sm font-bold text-primary-foreground shadow-lg shadow-primary/20 transition-all hover:bg-primary/90 active:scale-[0.99] disabled:opacity-60"
              >
                {loading ? <Loader2 size={18} className="animate-spin" /> : "Enviar enlace"}
              </button>
            </form>
          </>
        ) : (
          <div className="py-4 text-center">
            <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-success/10 text-success">
              <CheckCircle2 size={40} />
            </div>
            <h2 className="text-xl font-black tracking-tight text-foreground">
              Revisa tu correo
            </h2>
            <p className="mt-3 text-sm text-muted-foreground">
              Si <span className="font-semibold text-foreground">{correo}</span> está
              registrado, recibirás un enlace para restablecer tu contraseña en unos minutos.
            </p>
          </div>
        )}

        <div className="mt-8 border-t border-border pt-6 text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs font-semibold text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft size={14} />
            Volver al inicio de sesión
          </Link>
        </div>
      </section>
    </main>
  );
}
