"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Loader2, Mail, Lock, ArrowRight, Info } from "lucide-react";
import { loginUsuario } from "@/services/auth";
import { AuthLayout, AvisoError, BOTON_AUTH, INPUT_AUTH } from "@/components/auth-layout";

export default function LoginForm() {
  const router = useRouter();
  const [correo, setCorreo] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!error) return;
    const timer = setTimeout(() => setError(""), 8000);
    return () => clearTimeout(timer);
  }, [error]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const data = await loginUsuario(correo, password);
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
    <AuthLayout>
      <AvisoError titulo="No pudimos iniciar tu sesión" mensaje={error} onCerrar={() => setError("")} />

      <p className="text-sm font-semibold text-leaf">Hola de nuevo 👋</p>
      <h1 className="mt-1 text-3xl font-black tracking-tight text-foreground">Inicia sesión</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Ingresa con tu correo institucional para continuar.
      </p>

      <form onSubmit={handleSubmit} className="mt-8 space-y-5">
        <div className="space-y-1.5">
          <label htmlFor="correo" className="text-sm font-semibold text-foreground">
            Correo electrónico
          </label>
          <div className="relative">
            <Mail
              size={18}
              className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-muted-foreground"
            />
            <input
              id="correo"
              type="email"
              autoComplete="username"
              required
              value={correo}
              onChange={(e) => setCorreo(e.target.value)}
              placeholder="e2300625098@live.uleam.edu.ec"
              className={`${INPUT_AUTH} pr-4`}
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label htmlFor="password" className="text-sm font-semibold text-foreground">
              Contraseña
            </label>
            <Link
              href="/forgot-password"
              className="text-xs font-semibold text-primary hover:text-primary/80 hover:underline"
            >
              ¿Olvidaste tu contraseña?
            </Link>
          </div>
          <div className="relative">
            <Lock
              size={18}
              className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-muted-foreground"
            />
            <input
              id="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Tu contraseña"
              className={`${INPUT_AUTH} pr-12`}
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              className="absolute top-1/2 right-3 -translate-y-1/2 rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </div>

        <button type="submit" disabled={loading} className={BOTON_AUTH}>
          {loading ? (
            <Loader2 size={18} className="animate-spin" />
          ) : (
            <>
              Ingresar al sistema
              <ArrowRight size={18} className="transition-transform group-hover:translate-x-0.5" />
            </>
          )}
        </button>
      </form>

      {/* Ayuda para el primer ingreso */}
      <div className="mt-6 flex gap-3 rounded-xl border border-leaf/20 bg-accent/70 p-4">
        <Info size={18} className="mt-0.5 shrink-0 text-leaf" />
        <p className="text-xs leading-relaxed text-foreground/80">
          <span className="font-bold text-foreground">¿Es tu primer ingreso?</span> Tu contraseña
          temporal es tu número de cédula; el sistema te pedirá cambiarla al entrar.
        </p>
      </div>

      <p className="mt-8 text-center text-xs text-muted-foreground">
        ¿Problemas para ingresar? Comunícate con tu docente o con el administrador del sistema.
      </p>
    </AuthLayout>
  );
}
