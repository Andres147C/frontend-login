import { SeccionEnConstruccion } from "@/components/modulo-en-construccion";

// Apartados provisionales del módulo. Una página real en
// app/dashboard/postcosecha/<apartado>/page.tsx tiene prioridad sobre esta.
export default async function Seccion(props: PageProps<"/dashboard/postcosecha/[seccion]">) {
  const { seccion } = await props.params;
  return <SeccionEnConstruccion href="/dashboard/postcosecha" slug={seccion} />;
}
