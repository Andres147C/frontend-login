"use client";

import { useEffect, useState } from "react";
import { Check, Eye, EyeOff, KeyRound, Loader2, Lock, MailCheck, Send, ShieldAlert, ShieldCheck } from "lucide-react";
import { cambiarClave, enviarCodigoVerificacion } from "@/services/auth";
import { ApiError } from "@/utils/apiError";
import { BOTON_AUTH, INPUT_AUTH } from "@/components/auth-layout";

/** Regla de la contraseña nueva, marcada en verde cuando se cumple. */
export function Requisito({ label, cumplido }: { label: string; cumplido: boolean }) {
  return (
    <div
      className={`flex items-center gap-2 text-xs font-medium transition-colors ${
        cumplido ? "text-success" : "text-muted-foreground"
      }`}
    >
      <span
        className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full transition-all ${
          cumplido ? "bg-success text-white" : "border border-current opacity-50"
        }`}
      >
        {cumplido && <Check size={10} strokeWidth={3} />}
      </span>
      {label}
    </div>
  );
}

/** Mensaje de error dentro del formulario. */
export function ErrorFormulario({ mensaje }: { mensaje: string }) {
  return (
    <div className="mt-6 flex items-center gap-2 rounded-xl border border-destructive/20 bg-destructive/10 p-3 text-xs font-semibold text-destructive">
      <ShieldAlert size={16} className="shrink-0" /> {mensaje}
    </div>
  );
}

/** Campo de contraseña con ícono a la izquierda y, opcionalmente, el botón de mostrar/ocultar. */
export function CampoClave({
  id,
  label,
  value,
  onChange,
  visible,
  autoComplete,
  icono = "lock",
  onAlternarVisible,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  visible: boolean;
  autoComplete: string;
  icono?: "lock" | "key" | "shield";
  onAlternarVisible?: () => void;
}) {
  const Icono = icono === "key" ? KeyRound : icono === "shield" ? ShieldCheck : Lock;
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="text-sm font-semibold text-foreground">
        {label}
      </label>
      <div className="relative">
        <Icono
          size={18}
          className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-muted-foreground"
        />
        <input
          id={id}
          type={visible ? "text" : "password"}
          autoComplete={autoComplete}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="••••••••"
          className={`${INPUT_AUTH} ${onAlternarVisible ? "pr-12" : "pr-4"}`}
        />
        {onAlternarVisible && (
          <button
            type="button"
            onClick={onAlternarVisible}
            aria-label={visible ? "Ocultar contraseñas" : "Mostrar contraseñas"}
            className="absolute top-1/2 right-3 -translate-y-1/2 rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            {visible ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        )}
      </div>
    </div>
  );
}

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
      {error && <ErrorFormulario mensaje={error} />}

      <form onSubmit={handleSubmit} className="mt-6 space-y-5">
        {pideCodigo && (
          <div className="space-y-3 rounded-2xl border border-leaf/25 bg-accent/60 p-4">
            <div className="flex items-start gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                <MailCheck size={18} />
              </span>
              <p className="text-sm leading-relaxed text-foreground/85">
                <span className="font-bold text-foreground">1. Verifica tu correo.</span>{" "}
                {enviado ? "Enviamos un código de 6 dígitos a " : "Te enviaremos un código de 6 dígitos a "}
                <span className="font-semibold break-all text-foreground">{correo || "tu correo"}</span>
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
                className="w-full rounded-xl border border-input bg-card py-3.5 text-center font-mono text-2xl font-bold tracking-[0.5em] text-foreground outline-none transition-all placeholder:text-muted-foreground/40 focus:border-leaf focus:ring-4 focus:ring-leaf/15"
              />
            )}
            <button
              type="button"
              onClick={enviarCodigo}
              disabled={enviando || espera > 0}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-primary/30 bg-card py-2.5 text-sm font-semibold text-primary transition-colors hover:bg-primary/10 disabled:opacity-60"
            >
              {enviando ? <Loader2 size={15} className="animate-spin" /> : <Send size={15} />}
              {!enviado ? "Enviar código" : espera > 0 ? `Reenviar código en ${espera} s` : "Reenviar código"}
            </button>
          </div>
        )}

        <CampoClave
          id="actual"
          label="Contraseña actual"
          icono="key"
          value={claveActual}
          onChange={setClaveActual}
          visible={showPassword}
          autoComplete="current-password"
        />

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
            <Requisito
              label="Distinta de la actual"
              cumplido={password !== "" && validaciones.distinta}
            />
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
          {loading ? <Loader2 size={18} className="animate-spin" /> : textoBoton}
        </button>
      </form>
    </>
  );
}
