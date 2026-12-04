import { ModuloEmbebido } from "@/components/modulo-embebido";
import { SeccionEnConstruccion } from "@/components/modulo-en-construccion";

// Producción es un proyecto aparte (frontend-produccion): sus apartados se
// muestran incrustados, igual que Gestión agronómica y Postcosecha.
// El registro de tareas de los estudiantes se hace en la app móvil.
const PRODUCCION_URL = (process.env.NEXT_PUBLIC_PRODUCCION_URL ?? "http://localhost:3009").replace(/\/+$/, "");
const EN_PROYECTO = ["rendimiento", "estado"];

export default async function Seccion(props: PageProps<"/dashboard/produccion/[seccion]">) {
  const { seccion } = await props.params;
  if (!EN_PROYECTO.includes(seccion)) {
    return <SeccionEnConstruccion href="/dashboard/produccion" slug={seccion} />;
  }
  return <ModuloEmbebido src={`${PRODUCCION_URL}/${seccion}`} titulo="Producción" />;
}