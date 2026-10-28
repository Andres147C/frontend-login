"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, ArrowRight, CircleCheckBig, Loader2, LockKeyhole } from "lucide-react";
import { resetearPassword, validarToken } from "@/services/auth";
import { AuthLayout, BOTON_AUTH, IconoTitulo } from "@/components/auth-layout";
import { CampoClave, ErrorFormulario, Requisito } from "@/components/cambiar-clave-form";

function ResetPasswordContent() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token");

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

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
      <AuthLayout>
        <div className="flex flex-col items-center gap-4 py-16 text-center">
          <Loader2 className="animate-spin text-primary" size={32} />
          <p className="text-sm font-semibold text-muted-foreground">Validando enlace…</p>
        </div>
      </AuthLayout>
    );
  }

  if (isFinished) {
    return (
      <AuthLayout>
        <div className="animate-in fade-in zoom-in-95 duration-300">
          <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-success/10 text-success">
            <CircleCheckBig size={32} />
          </div>
          <h1 className="text-3xl font-black tracking-tight text-foreground">¡Listo!</h1>
          <p className="mt-3 text-sm text-muted-foreground">
            Tu contraseña se actualizó correctamente. Ya puedes iniciar sesión con ella.
          </p>
          <Link href="/" className={`${BOTON_AUTH} mt-8`}>
            Ir al inicio de sesión
            <ArrowRight size={18} className="transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout>
      <IconoTitulo>
        <LockKeyhole size={26} />
      </IconoTitulo>
      <h1 className="text-3xl font-black tracking-tight text-foreground">Crea una nueva contraseña</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Elige una contraseña segura que no hayas usado antes.
      </p>

      {error && <ErrorFormulario mensaje={error} />}

      {isTokenValid ? (
        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          <div className="space-y-3">
            <CampoClave
              id="password"
              label="Nueva contraseña"
              value={password}
              onChange={setPassword}
              visible={showPassword}
              autoComplete="new-password"
              onAlternarVisible={() => setShowPassword((v) => !v)}
            />
            <div className="grid grid-cols-2 gap-2 rounded-xl bg-muted/60 p-3">
              <Requisito label="Mínimo 8 caracteres" cumplido={validaciones.length} />
              <Requisito label="Una mayúscula" cumplido={validaciones.upper} />
              <Requisito label="Un número" cumplido={validaciones.number} />
              <Requisito label="Un carácter especial" cumplido={validaciones.special} />
              <Requisito label="Las dos coinciden" cumplido={validaciones.match} />
            </div>
          </div>

          <CampoClave
            id="confirm"
            label="Confirmar contraseña"
            icono="shield"
            value={confirmPassword}
            onChange={setConfirmPassword}
            visible={showPassword}
            autoComplete="new-password"
          />

          <button type="submit" disabled={!esValido || loading} className={BOTON_AUTH}>
            {loading ? <Loader2 size={18} className="animate-spin" /> : "Actualizar contraseña"}
          </button>
        </form>
      ) : (
        <Link
          href="/forgot-password"
          className="mt-6 inline-flex text-sm font-semibold text-primary hover:underline"
        >
          Solicitar un nuevo enlace
        </Link>
      )}

      <div>
        <Link
          href="/"
          className="mt-8 inline-flex items-center gap-2 text-sm font-semibold text-muted-foreground transition-colors hover:text-primary"
        >
          <ArrowLeft size={16} />
          Volver al inicio de sesión
        </Link>
      </div>
    </AuthLayout>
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
