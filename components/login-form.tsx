"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Loader2, AlertCircle, X, ShieldCheck } from "lucide-react";
import { loginUsuario } from "@/services/auth";
import { ThemeToggle } from "@/components/theme-toggle";

export default function LoginForm() {
  const router = useRouter();
  const [ruc, setRuc] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!error) return;
    const timer = setTimeout(() => setError(""), 8000);
    return () => clearTimeout(timer);
  }, [error]);

  const handleRucChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setRuc(e.target.value.replace(/\D/g, "").slice(0, 13));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const data = await loginUsuario(ruc, password);
      if (data.debe_cambiar_clave) {
        router.push("/primer-ingreso");
      } else {
        router.push("/dashboard");
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Error de conexión");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-background px-4 py-10 sm:px-6">
      {/* Alerta de error */}
      <div className="pointer-events-none fixed top-6 right-6 z-[100] w-full max-w-sm">
        {error && (
          <div className="animate-toast-in pointer-events-auto relative overflow-hidden rounded-lg border border-destructive/20 bg-card p-4 shadow-xl">
            <div className="flex items-start gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-destructive/10 text-destructive">
                <AlertCircle size={18} />
              </div>
              <div className="flex-1 pt-0.5">
                <p className="text-xs font-bold tracking-wide text-destructive/80 uppercase">
                  Error de autenticación
                </p>
                <p className="mt-1 text-sm font-medium text-foreground">{error}</p>
              </div>
              <button
                onClick={() => setError("")}
                aria-label="Cerrar"
                className="text-muted-foreground hover:text-foreground"
              >
                <X size={16} />
              </button>
            </div>
            <div className="absolute bottom-0 left-0 h-[3px] w-full bg-destructive/10">
              <div className="animate-progress h-full bg-destructive/50" />
            </div>
          </div>
        )}
      </div>

      {/* Decoración de fondo */}
      <div
        className="pointer-events-none absolute -top-24 -left-24 h-72 w-72 rounded-full bg-primary/10 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -right-24 -bottom-24 h-72 w-72 rounded-full bg-secondary/10 blur-3xl"
        aria-hidden="true"
      />

      <div className="absolute top-6 right-6 z-20">
        <ThemeToggle />
      </div>

      <div className="relative z-10 flex min-h-[82vh] w-full max-w-5xl overflow-hidden rounded-xl border border-border bg-card shadow-2xl">
        {/* Panel de marca */}
        <aside className="relative hidden w-1/2 flex-col justify-between bg-gradient-to-br from-primary to-secondary p-14 text-primary-foreground lg:flex">
          <div
            className="pointer-events-none absolute inset-0 opacity-10"
            style={{
              backgroundImage:
                "radial-gradient(circle at 20% 20%, white 0, transparent 45%), radial-gradient(circle at 80% 80%, white 0, transparent 40%)",
            }}
            aria-hidden="true"
          />
          <div className="relative flex items-center gap-3">
            <Image src="/logo.svg" alt="Logo" width={44} height={44} className="rounded-md" />
            <span className="text-lg font-black tracking-tight">Sistema Guanábana</span>
          </div>

          <div className="relative">
            <ShieldCheck size={36} className="mb-4 opacity-90" />
            <h2 className="text-2xl leading-snug font-bold">
              Plataforma integral para la gestión operativa y seguimiento institucional.
            </h2>
            <p className="mt-4 text-sm text-primary-foreground/80">
              Accede con tu RUC y contraseña para administrar lotes, tareas y reportes en un
              solo lugar.
            </p>
          </div>

          <p className="relative text-xs text-primary-foreground/70">
            © {new Date().getFullYear()} Sistema Guanábana. Todos los derechos reservados.
          </p>
        </aside>

        {/* Formulario */}
        <section className="flex w-full flex-col justify-center px-6 py-16 sm:px-12 lg:w-1/2 lg:px-16">
          <div className="mb-8 flex flex-col items-center gap-3 lg:hidden">
            <Image src="/logo.svg" alt="Logo" width={48} height={48} className="rounded-md" />
          </div>

          <h1 className="text-center text-2xl font-black tracking-tight text-primary lg:text-left">
            INICIAR SESIÓN
          </h1>
          <p className="mt-1 text-center text-sm text-muted-foreground lg:text-left">
            Ingresa tus credenciales para continuar
          </p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            <div className="space-y-1.5">
              <label htmlFor="ruc" className="text-xs font-bold text-foreground">
                RUC<span className="text-destructive">*</span>
              </label>
              <input
                id="ruc"
                type="text"
                inputMode="numeric"
                required
                value={ruc}
                onChange={handleRucChange}
                placeholder="Ingrese su RUC"
                className="w-full rounded-md border border-input bg-background px-4 py-3 text-sm font-medium text-foreground outline-none transition-all placeholder:text-muted-foreground focus:border-primary focus:ring-4 focus:ring-primary/10"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label htmlFor="password" className="text-xs font-bold text-foreground">
                  Contraseña<span className="text-destructive">*</span>
                </label>
              </div>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Ingrese su contraseña"
                  className="w-full rounded-md border border-input bg-background px-4 py-3 pr-11 text-sm font-medium text-foreground outline-none transition-all placeholder:text-muted-foreground focus:border-primary focus:ring-4 focus:ring-primary/10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute top-1/2 right-3 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-md bg-primary py-3.5 text-sm font-bold text-primary-foreground shadow-lg shadow-primary/20 transition-all hover:bg-primary/90 active:scale-[0.99] disabled:opacity-60"
            >
              {loading ? <Loader2 size={18} className="animate-spin" /> : "Iniciar Sesión"}
            </button>

            <div className="text-center">
              <Link
                href="/forgot-password"
                className="text-xs font-semibold text-primary hover:text-primary/80 hover:underline"
              >
                ¿Has olvidado tu contraseña?
              </Link>
            </div>
          </form>
        </section>
      </div>
    </main>
  );
}
