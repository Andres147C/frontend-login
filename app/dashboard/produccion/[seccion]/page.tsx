import { SeccionEnConstruccion } from "@/components/modulo-en-construccion";

// Apartados provisionales del módulo. Una página real en
// app/dashboard/produccion/<apartado>/page.tsx tiene prioridad sobre esta.
export default async function Seccion(props: PageProps<"/dashboard/produccion/[seccion]">) {
  const { seccion } = await props.params;
  return <SeccionEnConstruccion href="/dashboard/produccion" slug={seccion} />;
}
