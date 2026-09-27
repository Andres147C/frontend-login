import { ModuloEmbebido } from "@/components/modulo-embebido";

const ESTUDIANTES_URL = process.env.NEXT_PUBLIC_ESTUDIANTES_URL ?? "http://localhost:3002";

export default function UsuariosPage() {
  return <ModuloEmbebido src={ESTUDIANTES_URL} titulo="Usuarios" />;
}
