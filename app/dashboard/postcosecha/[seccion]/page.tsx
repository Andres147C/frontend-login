import { ModuloEmbebido } from "@/components/modulo-embebido";
import { SeccionEnConstruccion } from "@/components/modulo-en-construccion";

// Postcosecha es un proyecto aparte (frontend-postcosecha): los apartados que
// ya tiene se muestran incrustados, igual que Gestión agronómica y Usuarios.
// Los demás siguen como provisionales hasta su sprint.
const POSTCOSECHA_URL = (process.env.NEXT_PUBLIC_POSTCOSECHA_URL ?? "http://localhost:3007").replace(/\/+$/, "");
const EN_PROYECTO = ["recepcion", "historial", "pedidos", "despacho", "procesamiento", "inventario", "comercializacion", "qr", "reportes"];

export default async function Seccion(props: PageProps<"/dashboard/postcosecha/[seccion]">) {
  const { seccion } = await props.params;
  if (!EN_PROYECTO.includes(seccion)) {
    return <SeccionEnConstruccion href="/dashboard/postcosecha" slug={seccion} />;
  }
  return <ModuloEmbebido src={`${POSTCOSECHA_URL}/${seccion}`} titulo="Postcosecha" />;
}
