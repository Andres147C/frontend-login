"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Bell, BellRing, CheckCheck, Inbox } from "lucide-react";
import {
  Notificacion,
  listarNotificaciones,
  marcarNotificacionLeida,
  marcarTodasLeidas,
} from "@/services/notificaciones";

/** Cada cuánto se revisan avisos nuevos (además de al volver a la pestaña). */
const INTERVALO_MS = 30_000;

/** «hace 5 min», «hace 2 h», «hace 3 d». */
function hace(fecha: string) {
  const min = Math.max(0, Math.round((Date.now() - new Date(fecha).getTime()) / 60_000));
  if (min < 1) return "ahora";
  if (min < 60) return `hace ${min} min`;
  const h = Math.round(min / 60);
  if (h < 24) return `hace ${h} h`;
  return `hace ${Math.round(h / 24)} d`;
}

/**
 * Campanita de la barra superior: avisos de todos los módulos (por ejemplo,
 * una solicitud de fruta de Alimentos). Al abrir uno lleva a su pantalla.
 */
export function Campanita() {
  const router = useRouter();
  const [abierta, setAbierta] = useState(false);
  const [items, setItems] = useState<Notificacion[]>([]);
  const [noLeidas, setNoLeidas] = useState(0);
  const [nueva, setNueva] = useState(false);
  const previas = useRef(0);
  const caja = useRef<HTMLDivElement>(null);

  const cargar = useCallback(async () => {
    try {
      const datos = await listarNotificaciones();
      setItems(datos.items);
      setNoLeidas(datos.no_leidas);
      // Si llegó algo nuevo, la campana se mueve un momento.
      if (datos.no_leidas > previas.current) {
        setNueva(true);
        setTimeout(() => setNueva(false), 1500);
      }
      previas.current = datos.no_leidas;
    } catch {
      // Sin conexión: se reintenta en el siguiente ciclo (un 401 ya cierra la sesión).
    }
  }, []);

  useEffect(() => {
    // Primera carga sin bloquear el render; luego cada INTERVALO_MS y al volver a la pestaña.
    const inicial = setTimeout(cargar, 0);
    const id = setInterval(cargar, INTERVALO_MS);
    const alVolver = () => document.visibilityState === "visible" && cargar();
    document.addEventListener("visibilitychange", alVolver);
    return () => {
      clearTimeout(inicial);
      clearInterval(id);
      document.removeEventListener("visibilitychange", alVolver);
    };
  }, [cargar]);

  // Se cierra al hacer clic fuera o con Escape.
  useEffect(() => {
    if (!abierta) return;
    const fuera = (e: MouseEvent) => !caja.current?.contains(e.target as Node) && setAbierta(false);
    const tecla = (e: KeyboardEvent) => e.key === "Escape" && setAbierta(false);
    document.addEventListener("mousedown", fuera);
    document.addEventListener("keydown", tecla);
    return () => {
      document.removeEventListener("mousedown", fuera);
      document.removeEventListener("keydown", tecla);
    };
  }, [abierta]);

  const abrir = async (n: Notificacion) => {
    setAbierta(false);
    if (!n.leida_at) {
      setItems((lista) => lista.map((x) => (x.id === n.id ? { ...x, leida_at: new Date().toISOString() } : x)));
      setNoLeidas((c) => Math.max(0, c - 1));
      previas.current = Math.max(0, previas.current - 1);
      marcarNotificacionLeida(n.id).catch(() => {});
    }
    if (n.enlace?.startsWith("/dashboard")) router.push(n.enlace);
  };

  const leerTodas = async () => {
    setItems((lista) => lista.map((x) => x.leida_at ? x : { ...x, leida_at: new Date().toISOString() }));
    setNoLeidas(0);
    previas.current = 0;
    marcarTodasLeidas().catch(() => {});
  };

  const Icono = noLeidas > 0 ? BellRing : Bell;

  return (
    <div ref={caja} className="relative">
      <button
        type="button"
        onClick={() => {
          setAbierta((v) => !v);
          if (!abierta) cargar();
        }}
        aria-label={noLeidas ? `Notificaciones: ${noLeidas} sin leer` : "Notificaciones"}
        aria-expanded={abierta}
        className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border bg-card text-primary shadow-sm transition-all hover:border-leaf/40 hover:bg-accent"
      >
        <Icono size={18} className={nueva ? "animate-bounce" : ""} />
        {noLeidas > 0 && (
          <span className="absolute -top-1.5 -right-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-destructive px-1 text-[10px] font-bold text-white ring-2 ring-card">
            {noLeidas > 9 ? "9+" : noLeidas}
          </span>
        )}
      </button>

      {abierta && (
        <div className="animate-in fade-in slide-in-from-top-2 absolute right-0 z-50 mt-2 w-[min(24rem,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-border bg-popover shadow-2xl duration-150">
          <div className="flex items-center justify-between gap-2 border-b border-border px-4 py-3">
            <p className="text-sm font-bold text-foreground">
              Notificaciones
              {noLeidas > 0 && <span className="ml-1.5 text-xs font-semibold text-muted-foreground">({noLeidas} sin leer)</span>}
            </p>
            {noLeidas > 0 && (
              <button
                type="button"
                onClick={leerTodas}
                className="flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-primary hover:bg-accent"
              >
                <CheckCheck size={14} /> Marcar todas
              </button>
            )}
          </div>

          {items.length === 0 ? (
            <div className="flex flex-col items-center gap-2 px-6 py-10 text-center">
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
                <Inbox size={20} />
              </span>
              <p className="text-sm font-semibold text-foreground">No tienes notificaciones</p>
              <p className="text-xs text-muted-foreground">Aquí verás los avisos de los módulos del sistema.</p>
            </div>
          ) : (
            <ul className="custom-scrollbar max-h-[60vh] divide-y divide-border overflow-y-auto">
              {items.map((n) => (
                <li key={n.id}>
                  <button
                    type="button"
                    onClick={() => abrir(n)}
                    className={`flex w-full gap-3 px-4 py-3 text-left transition-colors hover:bg-muted ${n.leida_at ? "" : "bg-accent/50"}`}
                  >
                    <span
                      className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${n.leida_at ? "bg-transparent" : "bg-leaf"}`}
                      aria-hidden="true"
                    />
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center justify-between gap-2">
                        <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-bold text-primary">{n.modulo}</span>
                        <span className="shrink-0 text-[11px] text-muted-foreground">{hace(n.creado_at)}</span>
                      </span>
                      <span className="mt-1 block text-sm font-semibold text-foreground">{n.titulo}</span>
                      <span className="mt-0.5 line-clamp-2 block text-xs text-muted-foreground">{n.mensaje}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
