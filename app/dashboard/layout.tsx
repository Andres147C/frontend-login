"use client";

import React, {
  useEffect,
  useState,
  ReactNode,
  Dispatch,
  SetStateAction,
} from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  User as UserIcon,
  LogOut,
  Menu,
  ShieldCheck,
  Search,
  AlertCircle,
  ChevronDown,
} from "lucide-react";
import { Command } from "cmdk";
import { debeCambiarClave, leerUserData, logoutUsuario, validarSesion } from "@/services/auth";
import { limpiarSesionLocal } from "@/services/apiConfig";
import { MODULOS, ModuloSistema, SeccionModulo, hrefSeccion, seccionesVisibles } from "@/lib/modulos";
import { ThemeToggle } from "@/components/theme-toggle";
import { UserData } from "@/types/auth";
import { Role } from "@/types/roles";

/**
 * Texto del menú lateral: siempre visible en móvil (cajón abierto); en
 * escritorio el menú es una barra de íconos que se expande al pasar el mouse.
 */
const ETIQUETA = "transition-opacity duration-300 lg:opacity-0 lg:group-hover:opacity-100";

const claseItem = (activo: boolean) =>
  `group/item flex w-full items-center gap-4 rounded-lg px-6 py-4 text-[15px] font-bold tracking-wide transition-all ${
    activo
      ? "border border-primary/20 bg-primary/10 text-primary shadow-sm"
      : "text-muted-foreground hover:bg-foreground/[0.04] hover:text-foreground"
  }`;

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
  onConfirm,
  onCancel,
}: {
  isOpen: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
      <div
        className="animate-in fade-in absolute inset-0 bg-background/60 backdrop-blur-sm duration-200"
        onClick={onCancel}
      />
      <div className="animate-in zoom-in-95 relative w-full max-w-sm rounded-xl border border-border bg-card p-8 shadow-2xl duration-200">
        <div className="flex flex-col items-center gap-4 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-lg bg-destructive/10 text-destructive">
            <AlertCircle size={30} />
          </div>
          <div>
            <h3 className="mb-2 text-lg font-black tracking-tight text-foreground">
              ¿Cerrar sesión?
            </h3>
            <p className="text-xs font-semibold tracking-wide text-muted-foreground">
              ¿Estás seguro de que deseas salir del sistema?
            </p>
          </div>
          <div className="mt-2 flex w-full flex-col gap-2">
            <button
              onClick={onConfirm}
              className="w-full rounded-md bg-destructive py-3 text-[11px] font-black tracking-widest text-destructive-foreground uppercase shadow-lg shadow-destructive/20 transition-all hover:opacity-90"
            >
              Confirmar salida
            </button>
            <button
              onClick={onCancel}
              className="w-full rounded-md bg-muted py-3 text-[11px] font-black tracking-widest text-foreground uppercase transition-all hover:bg-muted/70"
            >
              Cancelar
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
  const className = claseItem(active);

  const contenido = (
    <>
      <span className="shrink-0 transition-transform group-hover/item:scale-110">
        {icon}
      </span>
      <span className={`block truncate ${ETIQUETA}`}>
        {label}
      </span>
    </>
  );

  return (
    <Link href={href} onClick={onClick} className={className}>
      {contenido}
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
        <span className="shrink-0 transition-transform group-hover/item:scale-110">
          <Icon size={24} />
        </span>
        <span className={`block flex-1 truncate text-left ${ETIQUETA}`}>{modulo.label}</span>
        <ChevronDown
          size={16}
          className={`shrink-0 transition-transform ${ETIQUETA} ${abierto ? "rotate-180" : ""}`}
        />
      </button>

      {abierto && (
        // En escritorio el submenú solo se ve con la barra expandida.
        <ul className="mt-1 mb-2 ml-9 space-y-0.5 border-l border-border pl-3 lg:hidden lg:group-hover:block">
          {secciones.map((seccion) => {
            const href = hrefSeccion(modulo, seccion);
            const { icon: IconSeccion } = seccion;
            return (
              <li key={seccion.slug}>
                <Link
                  href={href}
                  onClick={onNavegar}
                  className={`flex items-center gap-2.5 rounded-md px-3 py-2 text-[13px] font-semibold transition-colors ${
                    pathname === href
                      ? "bg-primary/10 text-primary"
                      : "text-muted-foreground hover:bg-foreground/[0.04] hover:text-foreground"
                  }`}
                >
                  <IconSeccion size={16} className="shrink-0" />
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
      className="fixed inset-0 z-[100] flex items-start justify-center bg-background/40 p-4 pt-[10vh] backdrop-blur-md"
    >
      <div className="animate-in fade-in zoom-in-95 w-full max-w-lg overflow-hidden rounded-3xl border border-border bg-card shadow-2xl duration-200">
        <div className="flex items-center gap-3 border-b border-border px-4 py-4">
          <Search size={20} className="text-primary" />
          <Command.Input
            placeholder="¿A dónde quieres ir?"
            className="w-full bg-transparent text-sm font-medium outline-none"
          />
        </div>
        <Command.List className="custom-scrollbar max-h-80 overflow-y-auto p-2">
          <Command.Empty className="p-8 text-center text-xs font-black text-muted-foreground uppercase">
            No hay resultados
          </Command.Empty>
          <Command.Group
            heading="Navegación disponible"
            className="px-3 py-2 text-[10px] font-black tracking-widest text-primary uppercase"
          >
            {items.map((item) => (
              <Command.Item
                key={item.href}
                onSelect={() => {
                  router.push(item.href);
                  setOpen(false);
                }}
                className="flex cursor-pointer items-center gap-3 rounded-xl px-3 py-3 text-xs font-bold transition-all aria-selected:bg-primary/10 aria-selected:text-primary"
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
            className="flex cursor-pointer items-center gap-3 rounded-xl px-3 py-3 text-xs font-bold text-destructive uppercase aria-selected:bg-destructive/10"
          >
            <LogOut size={16} /> Cerrar sesión
          </Command.Item>
        </Command.List>
      </div>
    </Command.Dialog>
  );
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
    setUserData(leerUserData());

    // La cookie solo prueba que HUBO sesión; aquí se confirma contra el
    // backend que sigue viva (sesión única, logout en otra pestaña, etc.).
    // Un 401 ya lo resuelve fetchConAuth (limpia y vuelve al login); ante un
    // fallo de red se conserva la sesión local.
    // También trae los permisos al día (un docente pudo delegar o quitar alguno).
    validarSesion()
      .then((datos) => {
        if (debeCambiarClave()) router.replace("/primer-ingreso");
        else setUserData(datos);
      })
      .catch(() => {});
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
  // usuario tiene permiso; "Usuarios" es para administradores y docentes.
  const codigos = new Set(userData.permisos.map((p) => p.codigo));
  const gruposVisibles = MODULOS.map((modulo) => ({
    modulo,
    secciones: seccionesVisibles(modulo, codigos),
  })).filter((g) => g.secciones.length > 0);

  const itemDashboard: NavItemData = {
    href: "/dashboard",
    label: "Dashboard",
    icon: <LayoutDashboard size={24} />,
    show: true,
  };
  const itemUsuarios: NavItemData = {
    // Módulo frontend-estudiantes, incrustado dentro de este mismo layout.
    href: "/dashboard/usuarios",
    label: "Usuarios",
    icon: <Users size={24} />,
    show: esRol(Role.ADMINISTRADOR, Role.DOCENTE),
  };

  // Para el buscador (Ctrl+K): cada apartado como destino directo.
  const itemsBuscador: NavItemData[] = [
    itemDashboard,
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
    itemUsuarios,
  ].filter((item) => item.show);

  return (
    <div className="flex h-screen w-full overflow-hidden bg-background font-sans text-foreground">
      <ConfirmarCerrarSesion
        isOpen={showConfirm}
        onConfirm={handleLogoutFinal}
        onCancel={() => setShowConfirm(false)}
      />

      <CommandMenu
        open={isCommandOpen}
        setOpen={setIsCommandOpen}
        items={itemsBuscador}
        onLogout={handleLogoutTrigger}
      />

      <aside
        className={`group fixed inset-y-0 left-0 z-50 flex h-full shrink-0 flex-col border-r border-border bg-card transition-all duration-500 lg:relative lg:w-20 lg:translate-x-0 lg:hover:w-72 ${
          isMenuOpen ? "w-72 translate-x-0 shadow-2xl" : "w-72 -translate-x-full"
        }`}
      >
        <div className="flex h-24 items-center justify-between overflow-hidden p-5">
          <div className="flex shrink-0 items-center gap-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl shadow-lg">
              <Image src="/logo.svg" alt="Logo" width={40} height={40} priority className="rounded-xl" />
            </div>
            <div className={`flex flex-col ${ETIQUETA}`}>
              <h2 className="text-lg leading-none font-black tracking-tight text-foreground">
                GUANÁBANA
              </h2>
            </div>
          </div>
          <div className={`block ${ETIQUETA}`}>
            <ThemeToggle />
          </div>
        </div>

        <nav className="custom-scrollbar mt-4 flex-1 space-y-2 overflow-y-auto px-1">
          <NavItem
            href={itemDashboard.href}
            active={pathname === "/dashboard"}
            icon={itemDashboard.icon}
            label={itemDashboard.label}
            onClick={() => setIsMenuOpen(false)}
          />
          {gruposVisibles.map(({ modulo, secciones }) => (
            <NavGrupo
              key={modulo.href}
              modulo={modulo}
              secciones={secciones}
              pathname={pathname}
              abierto={estaAbierto(modulo.href)}
              onAlternar={() => alternarGrupo(modulo.href)}
              onNavegar={() => setIsMenuOpen(false)}
            />
          ))}
          {itemUsuarios.show && (
            <NavItem
              href={itemUsuarios.href}
              active={pathname.startsWith(itemUsuarios.href)}
              icon={itemUsuarios.icon}
              label={itemUsuarios.label}
              onClick={() => setIsMenuOpen(false)}
            />
          )}
        </nav>

        <div className="border-t border-border bg-muted/40 p-4">
          <div className="flex min-w-[250px] flex-col gap-5">
            <Link
              href="/dashboard/perfil"
              className="group/profile flex items-center gap-3 px-0.5"
            >
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-border bg-background text-primary transition-all group-hover/profile:border-primary/50">
                <UserIcon size={22} />
              </div>
              <div className={`block ${ETIQUETA}`}>
                <p className="mb-1 truncate text-sm leading-none font-black tracking-tight text-foreground transition-colors group-hover/profile:text-primary">
                  {userData.nombre} {userData.apellidos}
                </p>
                <div className="flex items-center gap-1">
                  <ShieldCheck size={10} className="text-primary" />
                  <p className="text-xs font-bold text-muted-foreground">
                    {userData.rol}
                    {userData.carrera ? ` · ${userData.carrera.nombre}` : ""}
                  </p>
                </div>
              </div>
            </Link>

            <button
              onClick={handleLogoutTrigger}
              className="flex items-center gap-4 rounded-xl p-3 text-destructive transition-all hover:bg-destructive/10"
            >
              <LogOut size={20} className="shrink-0" />
              <span className={`block text-xs font-black tracking-widest uppercase ${ETIQUETA}`}>
                Cerrar sesión
              </span>
            </button>
          </div>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-40 flex h-20 items-center justify-between border-b border-border bg-card/50 px-6 backdrop-blur-md lg:hidden">
          <button onClick={() => setIsMenuOpen(true)} className="p-2 text-primary">
            <Menu size={26} />
          </button>
          <button
            onClick={() => setIsCommandOpen(true)}
            className="flex items-center gap-2 rounded-full border border-border px-3 py-2 text-xs font-semibold text-muted-foreground"
          >
            <Search size={14} /> Buscar
          </button>
        </header>

        <main className="h-full flex-1 overflow-y-auto bg-background p-6 transition-all duration-300 lg:p-12">
          <div className="animate-in fade-in slide-in-from-bottom-4 mx-auto max-w-[1600px] duration-700">
            {children}
          </div>
        </main>
      </div>

      {isMenuOpen && (
        <div
          className="fixed inset-0 z-[45] bg-background/80 backdrop-blur-sm lg:hidden"
          onClick={() => setIsMenuOpen(false)}
        />
      )}
    </div>
  );
}
