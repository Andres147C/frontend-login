import type { ReactNode } from "react";
import { AlertCircle, X, Wheat, ClipboardList, Bug, Cpu, PackageCheck, MapPin } from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";
import { IconoAgroGestion, LogoAgroGestion } from "@/components/marca";

/** Los módulos del sistema (uno por proyecto de titulación), mostrados en el panel de marca. */
const MODULOS = [
  { icon: Wheat, nombre: "Agronomía", detalle: "Lotes y labores" },
  { icon: ClipboardList, nombre: "Producción", detalle: "Tareas y rendimiento" },
  { icon: Bug, nombre: "Fitosanitario", detalle: "Plagas y tratamientos" },
  { icon: Cpu, nombre: "Monitoreo", detalle: "Sensores en vivo" },
  { icon: PackageCheck, nombre: "Postcosecha", detalle: "Trazabilidad y ventas" },
];

/** Clase común de los campos de texto de las pantallas de acceso (con ícono a la izquierda). */
export const INPUT_AUTH =
  "w-full rounded-xl border border-input bg-card py-3.5 pl-11 text-sm font-medium text-foreground outline-none transition-all placeholder:text-muted-foreground/70 focus:border-leaf focus:ring-4 focus:ring-leaf/15";

/** Botón principal de las pantallas de acceso. */
export const BOTON_AUTH =
  "group flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-3.5 text-sm font-semibold text-primary-foreground shadow-md shadow-primary/20 transition-all hover:bg-primary/90 hover:shadow-lg active:scale-[0.99] disabled:pointer-events-none disabled:opacity-50";

/** Ícono destacado sobre el título de una pantalla de acceso. */
export function IconoTitulo({ children }: { children: ReactNode }) {
  return (
    <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-accent text-primary ring-1 ring-primary/10">
      {children}
    </div>
  );
}

/** Aviso flotante de error (se cierra solo a los 8 s con el temporizador del formulario). */
export function AvisoError({
  titulo,
  mensaje,
  onCerrar,
}: {
  titulo: string;
  mensaje: string;
  onCerrar: () => void;
}) {
  return (
    <div className="pointer-events-none fixed top-6 right-6 z-[100] w-full max-w-sm px-4 sm:px-0">
      {mensaje && (
        <div
          role="alert"
          className="animate-toast-in pointer-events-auto relative overflow-hidden rounded-xl border border-destructive/20 bg-card p-4 shadow-xl"
        >
          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-destructive/10 text-destructive">
              <AlertCircle size={18} />
            </div>
            <div className="flex-1 pt-0.5">
              <p className="text-xs font-bold text-destructive">{titulo}</p>
              <p className="mt-1 text-sm font-medium text-foreground">{mensaje}</p>
            </div>
            <button onClick={onCerrar} aria-label="Cerrar" className="text-muted-foreground hover:text-foreground">
              <X size={16} />
            </button>
          </div>
          <div className="absolute bottom-0 left-0 h-[3px] w-full bg-destructive/10">
            <div className="animate-progress h-full bg-destructive/50" />
          </div>
        </div>
      )}
    </div>
  );
}

/** Panel izquierdo con la identidad de AgroGestión. En móvil se reduce a una cabecera. */
function PanelMarca() {
  return (
    <aside className="relative overflow-hidden text-white lg:h-screen">
      {/* Fondo: degradado con los verdes del logo + brillos + patrón de puntos */}
      <div className="absolute inset-0 bg-marca" aria-hidden="true" />
      <div className="absolute -top-32 -right-24 h-96 w-96 rounded-full bg-secondary/25 blur-3xl" aria-hidden="true" />
      <div className="absolute -bottom-40 -left-24 h-[28rem] w-[28rem] rounded-full bg-secondary/15 blur-3xl" aria-hidden="true" />
      <div
        className="absolute inset-0 opacity-[0.06]"
        style={{
          backgroundImage: "radial-gradient(circle at 1px 1px, white 1px, transparent 0)",
          backgroundSize: "22px 22px",
        }}
        aria-hidden="true"
      />
      {/* Colinas, como el campo del logo */}
      <svg
        className="absolute inset-x-0 bottom-0 hidden h-40 w-full lg:block"
        viewBox="0 0 800 160"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path d="M0 120 C200 60 420 70 800 110 L800 160 L0 160 Z" fill="#74c365" fillOpacity="0.18" />
        <path d="M0 150 C260 95 520 100 800 140 L800 160 L0 160 Z" fill="#0a1f15" fillOpacity="0.35" />
      </svg>

      {/* Móvil y tablet: cabecera compacta */}
      <div className="relative flex items-center gap-3 px-6 py-6 sm:px-10 lg:hidden">
        <IconoAgroGestion fondo="oscuro" className="h-12 w-12" priority />
        <div className="leading-tight">
          <p className="text-xl font-extrabold tracking-tight">
            Agro<span className="text-secondary">Gestión</span>
          </p>
          <p className="text-xs font-medium text-white/70">Plataforma integral de gestión agrícola</p>
        </div>
      </div>

      {/* Escritorio: panel completo */}
      <div className="relative mx-auto hidden h-full w-full max-w-[47rem] flex-col justify-center gap-9 px-12 py-10 lg:flex xl:px-14">
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
          <LogoAgroGestion fondo="oscuro" className="h-auto w-44 drop-shadow-xl xl:w-52" priority />
        </div>

        <div className="animate-in fade-in slide-in-from-bottom-4 max-w-xl delay-150 duration-700">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-secondary ring-1 ring-white/15 backdrop-blur">
            <MapPin size={13} />
            Granja Experimental Río Suma · ULEAM El Carmen
          </span>
          <h2 className="mt-4 text-3xl leading-tight font-black tracking-tight xl:text-4xl">
            Del cultivo a la mesa,{" "}
            <span className="bg-gradient-to-r from-[#a4f08f] to-[#d0ffc0] bg-clip-text text-transparent">
              todo en un solo lugar.
            </span>
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-white/75 xl:text-base">
            Docentes y estudiantes registran, siguen y analizan cada etapa del cultivo de guanábana:
            desde las labores en el lote hasta la venta del producto.
          </p>
        </div>

        <div className="relative">
          <p className="mb-3 text-xs font-bold tracking-wider text-white/60">MÓDULOS DEL SISTEMA</p>
          <ul className="grid grid-cols-2 gap-2 xl:grid-cols-3">
            {MODULOS.map(({ icon: Icon, nombre, detalle }) => (
              <li
                key={nombre}
                className="flex items-center gap-2.5 rounded-xl bg-white/[0.07] p-2.5 ring-1 ring-white/10 backdrop-blur transition-colors hover:bg-white/[0.12]"
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/10 text-secondary">
                  <Icon size={16} />
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-sm font-bold">{nombre}</span>
                  <span className="block truncate text-xs text-white/60">{detalle}</span>
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-5 text-xs text-white/50">
            © {new Date().getFullYear()} AgroGestión · Universidad Laica Eloy Alfaro de Manabí
          </p>
        </div>
      </div>
    </aside>
  );
}

/**
 * Estructura común de las pantallas de acceso (login, recuperar y restablecer
 * contraseña, primer ingreso): panel de marca a la izquierda y contenido a la derecha.
 */
export function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <main className="fondo-suave relative grid min-h-screen w-full lg:h-screen lg:grid-cols-2 lg:overflow-hidden">
      <PanelMarca />
      <div className="absolute top-5 right-5 z-20">
        <ThemeToggle />
      </div>
      <section className="relative flex flex-col items-center px-5 py-10 sm:px-10 lg:h-screen lg:overflow-y-auto lg:py-12">
        <div className="animate-in fade-in slide-in-from-bottom-4 my-auto w-full max-w-md duration-700">{children}</div>
      </section>
    </main>
  );
}
