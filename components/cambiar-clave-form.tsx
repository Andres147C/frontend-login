"use client";

import { useEffect, useState } from "react";
import { Eye, EyeOff, Loader2, MailCheck, ShieldAlert } from "lucide-react";
import { cambiarClave, enviarCodigoVerificacion } from "@/services/auth";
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

const INPUT =
  "w-full rounded-md border border-input bg-background px-4 py-3 text-sm font-medium text-foreground outline-none transition-all focus:border-primary focus:ring-4 focus:ring-primary/10";

/**
 * Cambio de contraseña estando autenticado (primer ingreso o desde el perfil).
 * Pide la contraseña actual: así un token robado no basta para cambiarla.
 * Con `verificarCorreo` (primer ingreso) pide también el código que se envía
 * al correo: así se comprueba que el correo es de quien está entrando.
 */
export function CambiarClaveForm({
  textoBoton,
  onCambiada,
  verificarCorreo = false,
}: {
  textoBoton: string;
  onCambiada: () => void;
  verificarCorreo?: boolean;
}) {
  const [pideCodigo, setPideCodigo] = useState(verificarCorreo);
  const [correo, setCorreo] = useState("");
  const [codigo, setCodigo] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [enviado, setEnviado] = useState(false);
  /** Segundos que faltan para poder pedir otro código. */
  const [espera, setEspera] = useState(0);
  const [claveActual, setClaveActual] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const validaciones = {
    length: password.length >= 8,
    number: /\d/.test(password),
    upper: /[A-Z]/.test(password),
    special: /[!@#$%^&*(),.?":{}|<>]/.test(password),
    match: password === confirmPassword && confirmPassword !== "",
    distinta: password !== claveActual,
  };
  const codigoValido = !pideCodigo || /^\d{6}$/.test(codigo);
  const esValido =
    claveActual !== "" && codigoValido && Object.values(validaciones).every(Boolean);

  useEffect(() => {
    if (espera <= 0) return;
    const t = setTimeout(() => setEspera((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [espera]);

  const enviarCodigo = async () => {
    setError("");
    setEnviando(true);
    try {
      const res = await enviarCodigoVerificacion();
      setCorreo(res.correo);
      if (res.verificado) {
        setPideCodigo(false);
      } else {
        setEnviado(true);
        setEspera(60);
      }
    } catch (err: unknown) {
      setError(err instanceof ApiError ? err.message : "No se pudo enviar el código");
    } finally {
      setEnviando(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!esValido) return;
    setError("");
    setLoading(true);
    try {
      await cambiarClave(claveActual, password, pideCodigo ? codigo : undefined);
      onCambiada();
    } catch (err: unknown) {
      setError(err instanceof ApiError ? err.message : "No se pudo actualizar la contraseña");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {error && (
        <div className="mt-5 flex items-center gap-2 rounded-md border border-destructive/20 bg-destructive/10 p-3 text-xs font-semibold text-destructive">
          <ShieldAlert size={16} /> {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-6 space-y-5">
        {pideCodigo && (
          <div className="space-y-3 rounded-md border border-primary/20 bg-accent/40 p-4">
            <div className="flex items-start gap-2">
              <MailCheck size={18} className="mt-0.5 shrink-0 text-primary" />
              <p className="text-xs text-foreground">
                <span className="font-bold">1. Verifica tu correo.</span>{" "}
                {enviado ? "Enviamos un código de 6 dígitos a " : "Te enviaremos un código de 6 dígitos a "}
                <span className="font-bold break-all">{correo || "tu correo"}</span>
                {enviado ? ". Revisa también la carpeta de correo no deseado." : "."}
              </p>
            </div>
            {enviado && (
              <input
                id="codigo"
                inputMode="numeric"
                autoComplete="one-time-code"
                aria-label="Código de verificación"
                value={codigo}
                onChange={(e) => setCodigo(e.target.value.replace(/\D/g, "").slice(0, 6))}
                placeholder="000000"
                className={`${INPUT} text-center font-mono text-lg tracking-[0.5em]`}
              />
            )}
            <button
              type="button"
              onClick={enviarCodigo}
              disabled={enviando || espera > 0}
              className="flex w-full items-center justify-center gap-2 rounded-md border border-primary/40 py-2.5 text-xs font-bold text-primary transition-colors hover:bg-primary/10 disabled:opacity-50"
            >
              {enviando && <Loader2 size={14} className="animate-spin" />}
              {!enviado ? "Enviar código" : espera > 0 ? `Reenviar código en ${espera} s` : "Reenviar código"}
            </button>
          </div>
        )}

        <div className="space-y-1.5">
          <label htmlFor="actual" className="text-xs font-bold text-foreground">
            Contraseña actual
          </label>
          <input
            id="actual"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            value={claveActual}
            onChange={(e) => setClaveActual(e.target.value)}
            placeholder="••••••••"
            className={INPUT}
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="password" className="text-xs font-bold text-foreground">
            Nueva contraseña
          </label>
          <div className="relative">
            <input
              id="password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className={`${INPUT} pr-11`}
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? "Ocultar contraseñas" : "Mostrar contraseñas"}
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
            <Requisito
              label="Distinta de la actual"
              cumplido={password !== "" && validaciones.distinta}
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="confirm" className="text-xs font-bold text-foreground">
            Confirmar contraseña
          </label>
          <input
            id="confirm"
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="••••••••"
            className={INPUT}
          />
        </div>

        <button
          type="submit"
          disabled={!esValido || loading}
          className="flex w-full items-center justify-center gap-2 rounded-md bg-primary py-3.5 text-sm font-bold text-primary-foreground shadow-lg shadow-primary/20 transition-all hover:bg-primary/90 active:scale-[0.99] disabled:opacity-40"
        >
          {loading ? <Loader2 size={18} className="animate-spin" /> : textoBoton}
        </button>
      </form>
    </>
  );
}
