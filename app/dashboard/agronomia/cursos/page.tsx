import { GraduationCap } from "lucide-react";
import { Cursos } from "@/components/agro/cursos";
import { Encabezado, RequierePermiso } from "@/components/agro/ui";

export default function CursosPage() {
  return (
    <RequierePermiso permisos={["AGRO_CURSOS"]} titulo="Cursos">
      <div className="space-y-6">
        <Encabezado
          icono={<GraduationCap size={24} />}
          titulo="Cursos"
          descripcion="Grupos de clase y sus estudiantes, para asignar actividades a todo el curso de una vez."
        />
        <Cursos />
      </div>
    </RequierePermiso>
  );
}
