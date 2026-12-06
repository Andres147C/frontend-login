"use client";

import { useTheme } from "next-themes";
import { Sun, Moon } from "lucide-react";
import { useSyncExternalStore } from "react";

// En el servidor no se conoce el tema elegido: false allí, true en el navegador.
const sinSuscripcion = () => () => {};
const enNavegador = () => true;
const enServidor = () => false;

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const mounted = useSyncExternalStore(sinSuscripcion, enNavegador, enServidor);

  if (!mounted) {
    return <div className="h-10 w-10 shrink-0 rounded-xl" aria-hidden="true" />;
  }

  return (
    <button
      type="button"
      onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
      title="Cambiar modo de color"
      aria-label="Cambiar modo de color"
      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border bg-card text-primary shadow-sm transition-all hover:border-leaf/40 hover:bg-accent"
    >
      {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
    </button>
  );
}
