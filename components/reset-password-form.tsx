"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Eye, EyeOff, CheckCircle2, Lock, ArrowLeft, ShieldAlert, Loader2 } from "lucide-react";
import { resetearPassword, validarToken } from "@/services/auth";
import { ThemeToggle } from "@/components/theme-toggle";

function Requisito({ label, cumplido }: { label: string; cumplido: boolean }) {
  return (
    <div
      className={`flex items-center gap-2 text-xs font-medium transition-colors ${
        cumplido ? "text-success" : "text-muted-foreground"
      }`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full transition-all ${
          cumplido ? "scale-125 bg-success" : "bg-current opacity-40"
        }`}
      />
      {label}
    </div>
  );
}

function ResetPasswordContent() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token");

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [isFinished, setIsFinished] = useState(false);
  const [isValidating, setIsValidating] = useState(true);
  const [isTokenValid, setIsTokenValid] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const verificar = async () => {
      if (!token) {
        setError("El enlace es inválido o está incompleto.");
        setIsValidating(false);
        return;
      }
      const valido = await validarToken(token);
      if (!valido) setError("El enlace ha expirado o no es válido.");
      setIsTokenValid(valido);
      setIsValidating(false);
    };
    verificar();
  }, [token]);

  const validaciones = {
    length: password.length >= 8,
    number: /\d/.test(password),
    upper: /[A-Z]/.test(password),
    special: /[!@#$%^&*(),.?":{}|<>]/.test(password),
    match: password === confirmPassword && confirmPassword !== "",
  };
  const esValido = Object.values(validaciones).every(Boolean);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isTokenValid || !esValido || !token) return;

    setError("");
    setLoading(true);
    const { ok, mensaje } = await resetearPassword(token, password);
    if (ok) {
      setIsFinished(true);
    } else {
      setError(mensaje ?? "No se pudo actualizar la contraseña.");
      // Si el enlace ya no sirve se oculta el formulario; si fue otro error
      // (ej. la contraseña no cumple una regla) se puede corregir y reintentar.
      if (!(await validarToken(token))) setIsTokenValid(false);
    }
    setLoading(false);
  };

  if (isValidating) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-background">
        <Loader2 className="animate-spin text-primary" size={32} />
        <p className="text-xs font-bold tracking-widest text-muted-foreground uppercase">
          Validando enlace...
        </p>
      </main>
    );
  }

  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-background px-4 py-10">
      <div
        className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-primary/10 blur-3xl"
        aria-hidden="true"
      />
      <div className="absolute top-6 right-6 z-20">
        <ThemeToggle />
      </div>

      <section className="relative z-10 w-full max-w-md rounded-xl border border-border bg-card p-10 shadow-2xl">
        {!isFinished ? (
          <>
            <div className="mb-6 flex justify-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-lg bg-accent text-primary">
                <Lock size={30} />
              </div>
            </div>
            <h1 className="text-center text-2xl font-black tracking-tight text-primary">
              Nueva contraseña
            </h1>
            <p className="mt-2 text-center text-sm text-muted-foreground">
              Define una nueva contraseña segura para tu cuenta.
            </p>

            {error && (
              <div className="mt-5 flex items-center gap-2 rounded-md border border-destructive/20 bg-destructive/10 p-3 text-xs font-semibold text-destructive">
                <ShieldAlert size={16} /> {error}
              </div>
            )}

            {isTokenValid && (
              <form onSubmit={handleSubmit} className="mt-6 space-y-5">
                <div className="space-y-1.5">
                  <label htmlFor="password" className="text-xs font-bold text-foreground">
                    Nueva contraseña
                  </label>
                  <div className="relative">
                    <input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full rounded-md border border-input bg-background px-4 py-3 pr-11 text-sm font-medium text-foreground outline-none transition-all focus:border-primary focus:ring-4 focus:ring-primary/10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      className="absolute top-1/2 right-3 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    >
                      {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-1.5 pt-2">
                    <Requisito label="Mínimo 8 caracteres" cumplido={validaciones.length} />
                    <Requisito label="Una mayúscula" cumplido={validaciones.upper} />
                    <Requisito label="Un número" cumplido={validaciones.number} />
                    <Requisito label="Un carácter especial" cumplido={validaciones.special} />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="confirm" className="text-xs font-bold text-foreground">
                    Confirmar contraseña
                  </label>
                  <div className="relative">
                    <input
                      id="confirm"
                      type={showConfirm ? "text" : "password"}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full rounded-md border border-input bg-background px-4 py-3 pr-11 text-sm font-medium text-foreground outline-none transition-all focus:border-primary focus:ring-4 focus:ring-primary/10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirm((v) => !v)}
                      className="absolute top-1/2 right-3 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    >
                      {showConfirm ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={!esValido || loading}
                  className="flex w-full items-center justify-center gap-2 rounded-md bg-primary py-3.5 text-sm font-bold text-primary-foreground shadow-lg shadow-primary/20 transition-all hover:bg-primary/90 active:scale-[0.99] disabled:opacity-40"
                >
                  {loading ? <Loader2 size={18} className="animate-spin" /> : "Actualizar contraseña"}
                </button>
              </form>
            )}
          </>
        ) : (
          <div className="py-4 text-center">
            <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-success/10 text-success">
              <CheckCircle2 size={40} />
            </div>
            <h2 className="text-xl font-black tracking-tight text-foreground">
              Contraseña actualizada
            </h2>
            <p className="mt-3 text-sm text-muted-foreground">
              Tu contraseña se actualizó correctamente. Ya puedes iniciar sesión.
            </p>
            <Link
              href="/"
              className="mt-8 inline-flex items-center gap-2 rounded-md border border-border px-6 py-3 text-xs font-bold text-foreground transition-all hover:bg-accent"
            >
              <ArrowLeft size={14} />
              Ir al inicio de sesión
            </Link>
          </div>
        )}
      </section>
    </main>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-background">
          <Loader2 className="animate-spin text-primary" size={32} />
        </div>
      }
    >
      <ResetPasswordContent />
    </Suspense>
  );
}
