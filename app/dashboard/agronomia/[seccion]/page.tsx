import { ModuloEmbebido } from "@/components/modulo-embebido";
import { SeccionEnConstruccion } from "@/components/modulo-en-construccion";
import { MODULOS } from "@/lib/modulos";

// Gestión agronómica es un proyecto aparte (frontend-agronomia): cada
// apartado se muestra incrustado, igual que el módulo Usuarios.
const AGRONOMIA_URL = (process.env.NEXT_PUBLIC_AGRONOMIA_URL ?? "http://localhost:3004").replace(/\/+$/, "");
const APARTADOS = MODULOS.find((m) => m.href === "/dashboard/agronomia")!.secciones.map((s) => s.slug);

export default async function Seccion(props: PageProps<"/dashboard/agronomia/[seccion]">) {
  const { seccion } = await props.params;
  if (!APARTADOS.includes(seccion)) {
    return <SeccionEnConstruccion href="/dashboard/agronomia" slug={seccion} />;
  }

  // Los filtros de la URL (?fecha=…, ?nueva=1…) pasan al módulo.
  const params = new URLSearchParams();
  for (const [clave, valor] of Object.entries(await props.searchParams)) {
    if (typeof valor === "string") params.set(clave, valor);
  }
  const query = params.toString();
  return (
    <ModuloEmbebido
      src={`${AGRONOMIA_URL}/${seccion}${query ? `?${query}` : ""}`}
      titulo="Gestión agronómica"
    />
  );
}
