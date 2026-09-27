"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Loader2, KeyRound, ShieldAlert } from "lucide-react";
import { cambiarClave } from "@/services/auth";
import { ThemeToggle } from "@/components/theme-toggle";
import { ApiError } from "@/utils/apiError";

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

export default function PrimerIngresoPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) router.replace("/");
  }, [router]);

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
    if (!esValido) return;
    setError("");
    setLoading(true);
    try {
      await cambiarClave(password);
      router.push("/dashboard");
    } catch (err: unknown) {
      setError(err instanceof ApiError ? err.message : "No se pudo actualizar la contraseña");
    } finally {
      setLoading(false);
    }
  };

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
          Por seguridad, debes definir una nueva contraseña antes de continuar.
        </p>

        {error && (
          <div className="mt-5 flex items-center gap-2 rounded-md border border-destructive/20 bg-destructive/10 p-3 text-xs font-semibold text-destructive">
            <ShieldAlert size={16} /> {error}
          </div>
        )}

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
            <input
              id="confirm"
              type={showPassword ? "text" : "password"}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-md border border-input bg-background px-4 py-3 text-sm font-medium text-foreground outline-none transition-all focus:border-primary focus:ring-4 focus:ring-primary/10"
            />
          </div>

          <button
            type="submit"
            disabled={!esValido || loading}
            className="flex w-full items-center justify-center gap-2 rounded-md bg-primary py-3.5 text-sm font-bold text-primary-foreground shadow-lg shadow-primary/20 transition-all hover:bg-primary/90 active:scale-[0.99] disabled:opacity-40"
          >
            {loading ? <Loader2 size={18} className="animate-spin" /> : "Guardar y continuar"}
          </button>
        </form>
      </section>
    </main>
  );
}
