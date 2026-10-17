import { ModuloEmbebido } from "@/components/modulo-embebido";

// El inicio (panel de decisiones rápidas o «Mis tareas» del estudiante) lo
// muestra el módulo de gestión agronómica (frontend-agronomia).
const AGRONOMIA_URL = (process.env.NEXT_PUBLIC_AGRONOMIA_URL ?? "http://localhost:3004").replace(/\/+$/, "");

export default function DashboardHome() {
  return <ModuloEmbebido src={`${AGRONOMIA_URL}/inicio`} titulo="Inicio" />;
}
