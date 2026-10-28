"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Mail, MailCheck, Loader2, Send } from "lucide-react";
import { solicitarRecuperacion } from "@/services/auth";
import { AuthLayout, AvisoError, BOTON_AUTH, INPUT_AUTH, IconoTitulo } from "@/components/auth-layout";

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
    const { ok, mensaje } = await solicitarRecuperacion(correo);
    if (ok) {
      setEnviado(true);
    } else {
      setError(mensaje ?? "No pudimos procesar tu solicitud. Intenta nuevamente.");
    }
    setLoading(false);
  };

  return (
    <AuthLayout>
      <AvisoError titulo="No se pudo enviar el enlace" mensaje={error} onCerrar={() => setError("")} />

      {!enviado ? (
        <>
          <IconoTitulo>
            <Mail size={26} />
          </IconoTitulo>
          <h1 className="text-3xl font-black tracking-tight text-foreground">Recupera tu contraseña</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Ingresa tu correo institucional y te enviaremos un enlace para crear una nueva
            contraseña.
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

            <button type="submit" disabled={loading} className={BOTON_AUTH}>
              {loading ? (
                <Loader2 size={18} className="animate-spin" />
              ) : (
                <>
                  Enviar enlace
                  <Send size={16} className="transition-transform group-hover:translate-x-0.5" />
                </>
              )}
            </button>
          </form>
        </>
      ) : (
        <div className="animate-in fade-in zoom-in-95 duration-300">
          <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-success/10 text-success">
            <MailCheck size={32} />
          </div>
          <h1 className="text-3xl font-black tracking-tight text-foreground">Revisa tu correo</h1>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            Si <span className="font-semibold text-foreground">{correo}</span> está registrado,
            recibirás un enlace para restablecer tu contraseña en unos minutos. Revisa también la
            carpeta de correo no deseado.
          </p>
        </div>
      )}

      <Link
        href="/"
        className="mt-8 inline-flex items-center gap-2 text-sm font-semibold text-muted-foreground transition-colors hover:text-primary"
      >
        <ArrowLeft size={16} />
        Volver al inicio de sesión
      </Link>
    </AuthLayout>
  );
}
