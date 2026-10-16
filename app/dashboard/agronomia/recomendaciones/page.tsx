import { Lightbulb } from "lucide-react";
import { Recomendaciones } from "@/components/agro/recomendaciones";
import { Encabezado, RequierePermiso } from "@/components/agro/ui";

export default function RecomendacionesPage() {
  return (
    <RequierePermiso permisos={["AGRO_RECOMENDACIONES"]} titulo="Recomendaciones">
      <div className="space-y-6">
        <Encabezado
          icono={<Lightbulb size={24} />}
          titulo="Recomendaciones del calendario"
          descripcion="Reglas por edad de la plantación y mes del año que generan las sugerencias del calendario."
        />
        <Recomendaciones />
      </div>
    </RequierePermiso>
  );
}
