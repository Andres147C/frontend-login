"use client";

import { useEffect, useState } from "react";
import { Sprout, Wheat, ClipboardList, Cpu } from "lucide-react";

const tarjetas = [
  { label: "Lotes activos", icon: Wheat, colorClass: "text-primary bg-primary/10" },
  { label: "Plantas registradas", icon: Sprout, colorClass: "text-success bg-success/10" },
  { label: "Tareas pendientes", icon: ClipboardList, colorClass: "text-info bg-info/10" },
  { label: "Sensores en línea", icon: Cpu, colorClass: "text-warning bg-warning/10" },
];

export default function DashboardHome() {
  const [nombre, setNombre] = useState("");

  useEffect(() => {
    setNombre(localStorage.getItem("user_nombre") ?? "");
  }, []);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-black tracking-tight text-foreground">
          Hola, {nombre || "bienvenido"} 👋
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Este es el resumen general de la plataforma.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {tarjetas.map(({ label, icon: Icon, colorClass }) => (
          <div
            key={label}
            className="rounded-2xl border border-border bg-card p-6 shadow-sm transition-all hover:shadow-md"
          >
            <div className={`mb-4 flex h-11 w-11 items-center justify-center rounded-xl ${colorClass}`}>
              <Icon size={22} />
            </div>
            <p className="text-3xl font-black tracking-tight text-foreground">—</p>
            <p className="mt-1 text-xs font-semibold text-muted-foreground">{label}</p>
          </div>
        ))}
      </div>

      <div className="rounded-2xl border border-dashed border-border bg-card/50 p-10 text-center">
        <p className="text-sm font-semibold text-muted-foreground">
          Los widgets y reportes de este módulo se irán conectando a los datos reales de
          Guanábana3 próximamente.
        </p>
      </div>
    </div>
  );
}
