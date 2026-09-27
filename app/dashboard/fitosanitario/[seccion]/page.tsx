import { SeccionEnConstruccion } from "@/components/modulo-en-construccion";

// Apartados provisionales del módulo. Una página real en
// app/dashboard/fitosanitario/<apartado>/page.tsx tiene prioridad sobre esta.
export default async function Seccion(props: PageProps<"/dashboard/fitosanitario/[seccion]">) {
  const { seccion } = await props.params;
  return <SeccionEnConstruccion href="/dashboard/fitosanitario" slug={seccion} />;
}
