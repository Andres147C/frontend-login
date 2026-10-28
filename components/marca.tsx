import Image from "next/image";

/**
 * Identidad visual de AgroGestión. Cada imagen tiene dos versiones: la normal
 * (verde sobre fondo claro) y la "clara" (blanca sobre fondo oscuro).
 *  - fondo="auto":   sigue el tema claro/oscuro de la página.
 *  - fondo="oscuro": siempre la versión clara (ej. sobre el panel verde del login).
 */
type Fondo = "auto" | "oscuro";

function DosVersiones({
  normal,
  clara,
  alt,
  ancho,
  alto,
  fondo,
  className = "",
  priority,
}: {
  normal: string;
  clara: string;
  alt: string;
  ancho: number;
  alto: number;
  fondo: Fondo;
  className?: string;
  priority?: boolean;
}) {
  if (fondo === "oscuro") {
    return <Image src={clara} alt={alt} width={ancho} height={alto} priority={priority} className={className} />;
  }
  return (
    <>
      <Image src={normal} alt={alt} width={ancho} height={alto} priority={priority} className={`${className} dark:hidden`} />
      <Image src={clara} alt={alt} width={ancho} height={alto} priority={priority} className={`${className} hidden dark:block`} />
    </>
  );
}

/** Logo completo: emblema, nombre y lema. */
export function LogoAgroGestion({
  fondo = "auto",
  className = "h-auto w-64",
  priority,
}: {
  fondo?: Fondo;
  className?: string;
  priority?: boolean;
}) {
  return (
    <DosVersiones
      normal="/brand/agrogestion-logo.png"
      clara="/brand/agrogestion-logo-claro.png"
      alt="AgroGestión · Plataforma integral de gestión agrícola"
      ancho={966}
      alto={656}
      fondo={fondo}
      className={className}
      priority={priority}
    />
  );
}

/** Solo el emblema (planta, campo y gráfico), para espacios pequeños. */
export function IconoAgroGestion({
  fondo = "auto",
  className = "h-10 w-10",
  priority,
}: {
  fondo?: Fondo;
  className?: string;
  priority?: boolean;
}) {
  return (
    <DosVersiones
      normal="/brand/agrogestion-icono.png"
      clara="/brand/agrogestion-icono-claro.png"
      alt="AgroGestión"
      ancho={512}
      alto={512}
      fondo={fondo}
      className={className}
      priority={priority}
    />
  );
}

/** Nombre en texto, con los dos tonos del logo ("Agro" oscuro, "Gestión" verde hoja). */
export function NombreMarca({ className = "text-lg" }: { className?: string }) {
  return (
    <span className={`font-extrabold tracking-tight ${className}`}>
      <span className="text-brand">Agro</span>
      <span className="text-leaf">Gestión</span>
    </span>
  );
}
