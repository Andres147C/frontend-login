"use client";

import React, {
  useEffect,
  useState,
  ReactNode,
  Dispatch,
  SetStateAction,
} from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  LogOut,
  Menu,
  Search,
  ChevronDown,
  ChevronRight,
  X,
  Loader2,
} from "lucide-react";
import { Command } from "cmdk";
import { debeCambiarClave, leerUserData, logoutUsuario, validarSesion } from "@/services/auth";
import { limpiarSesionLocal } from "@/services/apiConfig";
import { MODULOS, ModuloSistema, SeccionModulo, hrefSeccion, seccionesVisibles } from "@/lib/modulos";
import { ThemeToggle } from "@/components/theme-toggle";
import { Campanita } from "@/components/campanita";
import { IconoAgroGestion, NombreMarca } from "@/components/marca";
import { UserData } from "@/types/auth";
import { Role } from "@/types/roles";

/**
 * Texto del menú lateral: siempre visible en móvil (cajón abierto); en
 * escritorio el menú es una barra de íconos que se expande al pasar el mouse.
 */
const ETIQUETA = "transition-opacity duration-300 lg:opacity-0 lg:group-hover:opacity-100";

const claseItem = (activo: boolean) =>
  `group/item relative flex w-full items-center gap-3.5 rounded-xl px-4 py-3 text-sm font-semibold transition-all ${
    activo
      ? "bg-accent text-primary"
      : "text-muted-foreground hover:bg-muted hover:text-foreground"
  }`;

/** Barra verde a la izquierda del elemento activo. */
function MarcaActivo({ activo }: { activo: boolean }) {
  if (!activo) return null;
  return <span className="absolute top-2 bottom-2 -left-3 w-1 rounded-r-full bg-leaf" aria-hidden="true" />;
}

const ROL_LEGIBLE: Record<string, string> = {
  [Role.ADMINISTRADOR]: "Administrador",
  [Role.DOCENTE]: "Docente",
  [Role.ESTUDIANTE]: "Estudiante",
};

const iniciales = (u: UserData) =>
  `${u.nombre.trim()[0] ?? ""}${u.apellidos.trim()[0] ?? ""}`.toUpperCase() || "U";

/** Avatar con las iniciales del usuario. */
function Avatar({ userData, className = "h-10 w-10 text-sm" }: { userData: UserData; className?: string }) {
  return (
    <span
      className={`flex shrink-0 items-center justify-center rounded-full bg-primary font-bold text-primary-foreground shadow-sm ${className}`}
    >
      {iniciales(userData)}
    </span>
  );
}

// --- INTERFACES LOCALES ---
interface NavItemData {
  href: string;
  label: string;
  icon: ReactNode;
  show: boolean;
}

// --- VENTANA DE CONFIRMACIÓN ---
function ConfirmarCerrarSesion({
  isOpen,
  userData,
  onConfirm,
  onCancel,
}: {
  isOpen: boolean;
  userData: UserData;
  onConfirm: () => Promise<void>;
  onCancel: () => void;
}) {
  const [saliendo, setSaliendo] = useState(false);

  // Esc cierra la ventana (salvo mientras se está cerrando la sesión).
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !saliendo) onCancel();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [isOpen, saliendo, onCancel]);

  if (!isOpen) return null;

  const confirmar = async () => {
    setSaliendo(true);
    try {
      await onConfirm();
    } finally {
      setSaliendo(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
      <div
        className="animate-in fade-in absolute inset-0 bg-black/50 backdrop-blur-sm duration-200"
        onClick={() => !saliendo && onCancel()}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="titulo-cerrar-sesion"
        className="animate-in fade-in zoom-in-95 slide-in-from-bottom-2 relative w-full max-w-sm overflow-hidden rounded-3xl border border-border bg-card shadow-2xl duration-200"
      >
        {/* Cabecera con la identidad del sistema y el usuario */}
        <div className="bg-marca relative px-6 pt-6 pb-12 text-white">
          <div
            className="absolute inset-0 opacity-[0.07]"
            style={{
              backgroundImage: "radial-gradient(circle at 1px 1px, white 1px, transparent 0)",
              backgroundSize: "18px 18px",
            }}
            aria-hidden="true"
          />
          <div className="relative flex items-center justify-between">
            <span className="flex items-center gap-2 text-sm font-bold">
              <IconoAgroGestion fondo="oscuro" className="h-7 w-7" />
              <span>
                Agro<span className="text-secondary">Gestión</span>
              </span>
            </span>
            <button
              onClick={onCancel}
              disabled={saliendo}
              aria-label="Cancelar"
              className="rounded-lg p-1 text-white/70 transition-colors hover:bg-white/10 hover:text-white"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        <div className="-mt-9 flex flex-col items-center px-6 pb-6 text-center">
          <span className="relative">
            <Avatar userData={userData} className="h-[4.5rem] w-[4.5rem] text-xl ring-4 ring-card" />
            <span className="absolute -right-1 -bottom-1 flex h-7 w-7 items-center justify-center rounded-full bg-tertiary text-tertiary-foreground ring-4 ring-card">
              <LogOut size={13} />
            </span>
          </span>
          <h3 id="titulo-cerrar-sesion" className="mt-4 text-xl font-bold tracking-tight text-foreground">
            ¿Cerrar sesión, {userData.nombre.split(" ")[0]}?
          </h3>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Tendrás que ingresar de nuevo con tu correo y contraseña para volver al sistema.
          </p>

          <div className="mt-6 grid w-full grid-cols-2 gap-2.5">
            <button
              onClick={onCancel}
              disabled={saliendo}
              className="rounded-xl border border-border bg-card py-3 text-sm font-semibold text-foreground transition-colors hover:bg-muted disabled:opacity-50"
            >
              Quedarme
            </button>
            <button
              onClick={confirmar}
              disabled={saliendo}
              className="flex items-center justify-center gap-2 rounded-xl bg-tertiary py-3 text-sm font-semibold text-tertiary-foreground shadow-lg shadow-tertiary/25 transition-all hover:brightness-110 disabled:opacity-70"
            >
              {saliendo ? <Loader2 size={16} className="animate-spin" /> : <LogOut size={16} />}
              Salir
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// --- SUB-COMPONENTE NAVITEM ---
function NavItem({
  href,
  active,
  icon,
  label,
  onClick,
}: {
  href: string;
  active: boolean;
  icon: ReactNode;
  label: string;
  onClick?: () => void;
}) {
  return (
    <Link href={href} onClick={onClick} className={claseItem(active)}>
      <MarcaActivo activo={active} />
      <span className="shrink-0 transition-transform group-hover/item:scale-110">{icon}</span>
      <span className={`block truncate ${ETIQUETA}`}>{label}</span>
    </Link>
  );
}

// --- GRUPO CON SUBMENÚ (un módulo y sus apartados) ---
function NavGrupo({
  modulo,
  secciones,
  pathname,
  abierto,
  onAlternar,
  onNavegar,
}: {
  modulo: ModuloSistema;
  secciones: SeccionModulo[];
  pathname: string;
  abierto: boolean;
  onAlternar: () => void;
  onNavegar: () => void;
}) {
  const { icon: Icon } = modulo;
  const activo = pathname === modulo.href || pathname.startsWith(`${modulo.href}/`);

  return (
    <div>
      <button type="button" onClick={onAlternar} aria-expanded={abierto} className={claseItem(activo)}>
        <MarcaActivo activo={activo} />
        <span className="shrink-0 transition-transform group-hover/item:scale-110">
          <Icon size={22} />
        </span>
        <span className={`block flex-1 truncate text-left ${ETIQUETA}`}>{modulo.label}</span>
        <ChevronDown
          size={16}
          className={`shrink-0 transition-transform ${ETIQUETA} ${abierto ? "rotate-180" : ""}`}
        />
      </button>

      {abierto && (
        // En escritorio el submenú solo se ve con la barra expandida.
        <ul className="animate-in fade-in slide-in-from-top-1 mt-1 mb-2 ml-[1.6rem] space-y-0.5 border-l-2 border-border pl-3 duration-200 lg:hidden lg:group-hover:block">
          {secciones.map((seccion) => {
            const href = hrefSeccion(modulo, seccion);
            const { icon: IconSeccion } = seccion;
            return (
              <li key={seccion.slug}>
                <Link
                  href={href}
                  onClick={onNavegar}
                  className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] font-medium transition-colors ${
                    pathname === href
                      ? "bg-primary text-primary-foreground shadow-sm"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  }`}
                >
                  <IconSeccion size={15} className="shrink-0" />
                  <span className="truncate">{seccion.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

/** Título pequeño de un grupo del menú (solo con el menú expandido). */
function TituloGrupo({ children }: { children: ReactNode }) {
  return (
    <p className={`px-4 pt-4 pb-1.5 text-[11px] font-bold tracking-wider whitespace-nowrap text-muted-foreground/70 ${ETIQUETA}`}>
      {children}
    </p>
  );
}

// --- COMMAND PALETTE ---
function CommandMenu({
  open,
  setOpen,
  items,
  onLogout,
}: {
  open: boolean;
  setOpen: Dispatch<SetStateAction<boolean>>;
  items: NavItemData[];
  onLogout: () => void;
}) {
  const router = useRouter();
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((o) => !o);
      }
    };
    document.addEventListener("keydown", down);
    return () => document.removeEventListener("keydown", down);
  }, [setOpen]);

  if (!open) return null;

  return (
    <Command.Dialog
      open={open}
      onOpenChange={setOpen}
      className="fixed inset-0 z-[100] flex items-start justify-center bg-black/30 p-4 pt-[10vh] backdrop-blur-sm"
    >
      <div className="animate-in fade-in zoom-in-95 w-full max-w-lg overflow-hidden rounded-2xl border border-border bg-card shadow-2xl duration-200">
        <div className="flex items-center gap-3 border-b border-border px-4 py-4">
          <Search size={20} className="text-leaf" />
          <Command.Input
            placeholder="¿A dónde quieres ir?"
            className="w-full bg-transparent text-sm font-medium outline-none"
          />
          <kbd className="rounded-md border border-border bg-muted px-1.5 py-0.5 text-[10px] font-semibold text-muted-foreground">
            Esc
          </kbd>
        </div>
        <Command.List className="custom-scrollbar max-h-80 overflow-y-auto p-2">
          <Command.Empty className="p-8 text-center text-sm font-semibold text-muted-foreground">
            No hay resultados
          </Command.Empty>
          <Command.Group
            heading="Ir a"
            className="px-1 py-1 text-[11px] font-bold tracking-wider text-muted-foreground [&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5"
          >
            {items.map((item) => (
              <Command.Item
                key={item.href}
                onSelect={() => {
                  router.push(item.href);
                  setOpen(false);
                }}
                className="flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-foreground transition-all aria-selected:bg-accent aria-selected:text-primary"
              >
                {item.icon} {item.label}
              </Command.Item>
            ))}
          </Command.Group>
          <Command.Separator className="my-2 h-px bg-border" />
          <Command.Item
            onSelect={() => {
              setOpen(false);
              onLogout();
            }}
            className="flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-destructive aria-selected:bg-destructive/10"
          >
            <LogOut size={16} /> Cerrar sesión
          </Command.Item>
        </Command.List>
      </div>
    </Command.Dialog>
  );
}

/** Ruta actual como migas de pan: Inicio › Módulo › Apartado. */
function migasDePan(pathname: string): { label: string; href: string }[] {
  const migas = [{ label: "Inicio", href: "/dashboard" }];
  if (pathname.startsWith("/dashboard/perfil")) migas.push({ label: "Mi perfil", href: "/dashboard/perfil" });
  if (pathname.startsWith("/dashboard/cambiar-clave")) {
    migas.push({ label: "Mi perfil", href: "/dashboard/perfil" });
    migas.push({ label: "Cambiar contraseña", href: pathname });
  }
  if (pathname.startsWith("/dashboard/usuarios")) migas.push({ label: "Usuarios", href: "/dashboard/usuarios" });
  const modulo = MODULOS.find((m) => pathname === m.href || pathname.startsWith(`${m.href}/`));
  if (modulo) {
    migas.push({ label: modulo.label, href: modulo.href });
    const seccion = modulo.secciones.find((s) => pathname === hrefSeccion(modulo, s));
    if (seccion) migas.push({ label: seccion.label, href: pathname });
  }
  return migas;
}

// --- LAYOUT PRINCIPAL ---
export default function DashboardLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isCommandOpen, setIsCommandOpen] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  // Grupos que el usuario abrió o cerró a mano. El módulo de la página
  // actual se muestra desplegado salvo que lo haya cerrado.
  const [alternados, setAlternados] = useState<Set<string>>(new Set());
  const moduloActual = MODULOS.find((m) => pathname.startsWith(m.href))?.href;
  const estaAbierto = (href: string) => (href === moduloActual) !== alternados.has(href);

  const alternarGrupo = (href: string) =>
    setAlternados((prev) => {
      const nuevo = new Set(prev);
      if (nuevo.has(href)) nuevo.delete(href);
      else nuevo.add(href);
      return nuevo;
    });

  const [userData, setUserData] = useState<UserData>({
    nombre: "Usuario",
    apellidos: "",
    rol: Role.ESTUDIANTE,
    cedula: "",
    correo: "",
    carrera: null,
    permisos: [],
  });

  useEffect(() => {
    // Con la contraseña temporal no se entra al sistema: primero hay que cambiarla.
    if (debeCambiarClave()) {
      router.replace("/primer-ingreso");
      return;
    }
    let vigente = true;
    // Primero lo guardado en el navegador (el menú se pinta al instante, antes
    // de que responda el backend). Va en una promesa para no actualizar el
    // estado de forma síncrona dentro del efecto.
    void Promise.resolve().then(() => vigente && setUserData(leerUserData()));

    // La cookie solo prueba que HUBO sesión; aquí se confirma contra el
    // backend que sigue viva (sesión única, logout en otra pestaña, etc.).
    // Un 401 ya lo resuelve fetchConAuth (limpia y vuelve al login); ante un
    // fallo de red se conserva la sesión local.
    // También trae los permisos al día (un docente pudo delegar o quitar alguno).
    validarSesion()
      .then((datos) => {
        if (!vigente) return;
        if (debeCambiarClave()) router.replace("/primer-ingreso");
        else setUserData(datos);
      })
      .catch(() => {});
    return () => {
      vigente = false;
    };
  }, [router]);

  const esRol = (...roles: Role[]) => roles.includes(userData.rol as Role);

  const handleLogoutTrigger = () => setShowConfirm(true);
  const handleLogoutFinal = async () => {
    try {
      await logoutUsuario();
    } catch {
      limpiarSesionLocal();
      router.push("/");
    }
  };

  // --- MENÚ SEGÚN PERMISOS ---
  // Cada módulo (una tesis) aparece con los apartados para los que el
  // usuario tiene permiso, salvo los que no tienen web; "Usuarios" es para
  // administradores y docentes.
  const codigos = new Set(userData.permisos.map((p) => p.codigo));
  const gruposVisibles = MODULOS.filter((m) => !m.sinWeb).map((modulo) => ({
    modulo,
    secciones: seccionesVisibles(modulo, codigos),
  })).filter((g) => g.secciones.length > 0);

  const itemDashboard: NavItemData = {
    href: "/dashboard",
    label: "Inicio",
    icon: <LayoutDashboard size={22} />,
    show: true,
  };
  const itemUsuarios: NavItemData = {
    // Módulo frontend-estudiantes, incrustado dentro de este mismo layout.
    href: "/dashboard/usuarios",
    label: "Usuarios",
    icon: <Users size={22} />,
    show: esRol(Role.ADMINISTRADOR, Role.DOCENTE),
  };

  // Para el buscador (Ctrl+K): cada apartado como destino directo.
  const itemsBuscador: NavItemData[] = [
    { ...itemDashboard, icon: <LayoutDashboard size={16} /> },
    ...gruposVisibles.flatMap(({ modulo, secciones }) =>
      secciones.map((seccion) => {
        const { icon: IconSeccion } = seccion;
        return {
          href: hrefSeccion(modulo, seccion),
          label: `${modulo.label} › ${seccion.label}`,
          icon: <IconSeccion size={16} />,
          show: true,
        };
      })
    ),
    { ...itemUsuarios, icon: <Users size={16} /> },
  ].filter((item) => item.show);

  const migas = migasDePan(pathname);
  const rol = ROL_LEGIBLE[userData.rol] ?? userData.rol;
  const cerrarMenu = () => setIsMenuOpen(false);

  return (
    <div className="fondo-suave flex h-screen w-full overflow-hidden font-sans text-foreground">
      <ConfirmarCerrarSesion
        isOpen={showConfirm}
        userData={userData}
        onConfirm={handleLogoutFinal}
        onCancel={() => setShowConfirm(false)}
      />

      <CommandMenu
        open={isCommandOpen}
        setOpen={setIsCommandOpen}
        items={itemsBuscador}
        onLogout={handleLogoutTrigger}
      />

      {/* ============ Menú lateral ============ */}
      <aside
        className={`group fixed inset-y-0 left-0 z-50 flex h-full shrink-0 flex-col overflow-hidden border-r border-sidebar-border bg-sidebar transition-all duration-500 lg:relative lg:w-20 lg:translate-x-0 lg:hover:w-72 lg:hover:shadow-2xl ${
          isMenuOpen ? "w-72 translate-x-0 shadow-2xl" : "w-72 -translate-x-full"
        }`}
      >
        <div className="flex h-16 items-center justify-between gap-2 overflow-hidden border-b border-sidebar-border px-4">
          <Link href="/dashboard" onClick={cerrarMenu} className="flex min-w-0 items-center gap-3">
            <IconoAgroGestion className="h-11 w-11 shrink-0" priority />
            <span className={`flex min-w-0 flex-col ${ETIQUETA}`}>
              <NombreMarca className="text-lg leading-tight whitespace-nowrap" />
              <span className="text-[10px] font-medium whitespace-nowrap text-muted-foreground">
                Gestión agrícola · ULEAM
              </span>
            </span>
          </Link>
          <button
            onClick={cerrarMenu}
            aria-label="Cerrar menú"
            className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted lg:hidden"
          >
            <X size={20} />
          </button>
        </div>

        <nav className="custom-scrollbar flex-1 space-y-1 overflow-x-hidden overflow-y-auto px-3 py-3">
          <NavItem
            href={itemDashboard.href}
            active={pathname === "/dashboard"}
            icon={itemDashboard.icon}
            label={itemDashboard.label}
            onClick={cerrarMenu}
          />
          {gruposVisibles.length > 0 && <TituloGrupo>MÓDULOS</TituloGrupo>}
          {gruposVisibles.map(({ modulo, secciones }) => (
            <NavGrupo
              key={modulo.href}
              modulo={modulo}
              secciones={secciones}
              pathname={pathname}
              abierto={estaAbierto(modulo.href)}
              onAlternar={() => alternarGrupo(modulo.href)}
              onNavegar={cerrarMenu}
            />
          ))}
          {itemUsuarios.show && (
            <>
              <TituloGrupo>ADMINISTRACIÓN</TituloGrupo>
              <NavItem
                href={itemUsuarios.href}
                active={pathname.startsWith(itemUsuarios.href)}
                icon={itemUsuarios.icon}
                label={itemUsuarios.label}
                onClick={cerrarMenu}
              />
            </>
          )}
        </nav>

        <div className="border-t border-sidebar-border p-3">
          <div className="flex min-w-[16.5rem] items-center gap-2">
            <Link
              href="/dashboard/perfil"
              onClick={cerrarMenu}
              className="group/profile flex min-w-0 flex-1 items-center gap-3 rounded-xl p-1.5 transition-colors hover:bg-muted"
            >
              <Avatar userData={userData} />
              <span className={`min-w-0 ${ETIQUETA}`}>
                <span className="block truncate text-sm font-bold text-foreground group-hover/profile:text-primary">
                  {userData.nombre} {userData.apellidos}
                </span>
                <span className="block truncate text-xs text-muted-foreground">
                  {rol}
                  {userData.carrera ? ` · ${userData.carrera.nombre}` : ""}
                </span>
              </span>
            </Link>
            <button
              onClick={handleLogoutTrigger}
              title="Cerrar sesión"
              aria-label="Cerrar sesión"
              className={`shrink-0 rounded-lg p-2.5 text-muted-foreground transition-all hover:bg-destructive/10 hover:text-destructive ${ETIQUETA}`}
            >
              <LogOut size={18} />
            </button>
          </div>
        </div>
      </aside>

      {/* ============ Contenido ============ */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-40 flex h-16 shrink-0 items-center gap-3 border-b border-border bg-card/80 px-4 backdrop-blur-md sm:px-6 lg:px-8">
          <button
            onClick={() => setIsMenuOpen(true)}
            aria-label="Abrir menú"
            className="-ml-1 rounded-lg p-2 text-primary hover:bg-muted lg:hidden"
          >
            <Menu size={22} />
          </button>

          <nav aria-label="Ubicación" className="flex min-w-0 flex-1 items-center gap-1.5 text-sm">
            {migas.map((miga, i) => {
              const ultima = i === migas.length - 1;
              return (
                <span key={`${miga.href}-${i}`} className={`flex min-w-0 items-center gap-1.5 ${ultima ? "" : "hidden sm:flex"}`}>
                  {i > 0 && <ChevronRight size={14} className="shrink-0 text-muted-foreground/60" />}
                  {ultima ? (
                    <span className="truncate font-bold text-foreground">{miga.label}</span>
                  ) : (
                    <Link href={miga.href} className="truncate font-medium text-muted-foreground hover:text-primary">
                      {miga.label}
                    </Link>
                  )}
                </span>
              );
            })}
          </nav>

          <button
            onClick={() => setIsCommandOpen(true)}
            className="flex items-center gap-2 rounded-xl border border-border bg-background px-3 py-2 text-sm text-muted-foreground transition-colors hover:border-leaf/40 hover:text-foreground md:w-64"
          >
            <Search size={16} />
            <span className="hidden md:inline">Buscar…</span>
            <kbd className="ml-auto hidden rounded-md border border-border bg-muted px-1.5 py-0.5 text-[10px] font-semibold md:inline">
              Ctrl K
            </kbd>
          </button>
          <Campanita />
          <ThemeToggle />
          <Link href="/dashboard/perfil" title="Mi perfil" className="hidden sm:block">
            <Avatar userData={userData} className="h-10 w-10 text-sm ring-2 ring-background transition-transform hover:scale-105" />
          </Link>
        </header>

        <main className="h-full flex-1 overflow-y-auto p-6 transition-all duration-300 lg:p-8">
          <div className="animate-in fade-in slide-in-from-bottom-4 mx-auto max-w-[1600px] duration-700">
            {children}
          </div>
        </main>
      </div>

      {isMenuOpen && (
        <div
          className="fixed inset-0 z-[45] bg-black/40 backdrop-blur-sm lg:hidden"
          onClick={cerrarMenu}
        />
      )}
    </div>
  );
}
