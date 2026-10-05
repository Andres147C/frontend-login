"use client";

import { useState } from "react";
import { Eye, EyeOff, Loader2, ShieldAlert } from "lucide-react";
import { cambiarClave } from "@/services/auth";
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
 */
export function CambiarClaveForm({
  textoBoton,
  onCambiada,
}: {
  textoBoton: string;
  onCambiada: () => void;
}) {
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
  const esValido = claveActual !== "" && Object.values(validaciones).every(Boolean);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!esValido) return;
    setError("");
    setLoading(true);
    try {
      await cambiarClave(claveActual, password);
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
