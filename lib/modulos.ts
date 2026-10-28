import type { LucideIcon } from "lucide-react";
import {
  Wheat,
  ClipboardList,
  Bug,
  Cpu,
  PackageCheck,
  Map as MapIcon,
  CalendarCheck,
  BarChart3,
  ListChecks,
  TrendingUp,
  History,
  MessageCircle,
  FilePlus2,
  BookOpen,
  Activity,
  LineChart,
  SlidersHorizontal,
  Scale,
  QrCode,
  FlaskConical,
  Warehouse,
  ShoppingCart,
  HandCoins,
  Package,
  GraduationCap,
  Lightbulb,
} from "lucide-react";

/** Apartado de un módulo (submenú). Se muestra si el usuario tiene `permiso`. */
export interface SeccionModulo {
  /** Segmento de la URL: /dashboard/<modulo>/<slug> */
  slug: string;
  label: string;
  descripcion: string;
  /** Código de la tabla `permisos` que habilita este apartado. */
  permiso: string;
  icon: LucideIcon;
}

/**
 * Un módulo por proyecto de titulación. Aparece en el menú si el usuario
 * tiene el permiso de al menos uno de sus apartados.
 */
export interface ModuloSistema {
  href: string;
  label: string;
  /** Mismo valor que la columna `permisos.modulo` en la base. */
  modulo: string;
  descripcion: string;
  autor: string;
  icon: LucideIcon;
  secciones: SeccionModulo[];
}

export const MODULOS: ModuloSistema[] = [
  {
    href: "/dashboard/agronomia",
    label: "Gestión agronómica",
    modulo: "Gestión agronómica",
    descripcion: "Calendario de actividades, resultados, terrenos y lotes, insumos, cursos y recomendaciones del cultivo.",
    autor: "García",
    icon: Wheat,
    secciones: [
      { slug: "calendario", label: "Calendario", permiso: "AGRO_ACTIVIDADES", icon: CalendarCheck, descripcion: "Planificar actividades por día y hora, asignarlas a cursos o estudiantes y ver las sugerencias." },
      { slug: "resultados", label: "Resultados", permiso: "AGRO_ACTIVIDADES", icon: ListChecks, descripcion: "Lo que registraron los estudiantes al terminar sus tareas, para validarlo o anularlo." },
      { slug: "lotes", label: "Lotes y plantas", permiso: "AGRO_LOTES", icon: MapIcon, descripcion: "Terrenos con su mapa de lotes y plantas: etapa, edad y estado de cada árbol, con su historial." },
      { slug: "insumos", label: "Insumos", permiso: "AGRO_INSUMOS", icon: Package, descripcion: "Stock de insumos, entradas, ajustes y consumo por actividad." },
      { slug: "cursos", label: "Cursos", permiso: "AGRO_CURSOS", icon: GraduationCap, descripcion: "Grupos de clase y sus estudiantes para asignar actividades en grupo." },
      { slug: "recomendaciones", label: "Recomendaciones", permiso: "AGRO_RECOMENDACIONES", icon: Lightbulb, descripcion: "Reglas por edad del cultivo y mes que alimentan las sugerencias del calendario." },
      { slug: "reportes", label: "Reportes", permiso: "AGRO_REPORTES", icon: BarChart3, descripcion: "Indicadores, historial por lote y reportes agronómicos." },
    ],
  },
  {
    href: "/dashboard/produccion",
    label: "Producción",
    modulo: "Producción",
    descripcion: "Tareas del ciclo productivo y rendimiento por planta y lote.",
    autor: "Mera",
    icon: ClipboardList,
    secciones: [
      { slug: "tareas", label: "Mis tareas", permiso: "PROD_TAREAS", icon: ListChecks, descripcion: "Tareas asignadas y registro del ciclo productivo (floración, polinización, frutos)." },
      { slug: "rendimiento", label: "Rendimiento", permiso: "PROD_RENDIMIENTO", icon: TrendingUp, descripcion: "Rendimiento por planta y lote, y reportes en PDF/Excel." },
    ],
  },
  {
    href: "/dashboard/fitosanitario",
    label: "Fitosanitario",
    modulo: "Fitosanitario",
    descripcion: "Enfermedades, plagas, tratamientos y chatbot especializado.",
    autor: "Abad",
    icon: Bug,
    secciones: [
      { slug: "historial", label: "Historial fitosanitario", permiso: "FITO_CONSULTAR", icon: History, descripcion: "Enfermedades, plagas y tratamientos registrados por planta o lote." },
      { slug: "chatbot", label: "Chatbot", permiso: "FITO_CONSULTAR", icon: MessageCircle, descripcion: "Consultas técnicas sobre la sanidad del cultivo de guanábana." },
      { slug: "registro", label: "Registrar afectaciones", permiso: "FITO_REGISTRAR", icon: FilePlus2, descripcion: "Registrar enfermedades, plagas y tratamientos aplicados." },
      { slug: "conocimiento", label: "Base de conocimientos", permiso: "FITO_CONOCIMIENTO", icon: BookOpen, descripcion: "Información técnica que usa el chatbot para responder." },
    ],
  },
  {
    href: "/dashboard/monitoreo",
    label: "Monitoreo ambiental",
    modulo: "Monitoreo ambiental",
    descripcion: "Variables ambientales de los sensores, historial y alertas.",
    autor: "Pallaroso",
    icon: Cpu,
    secciones: [
      { slug: "variables", label: "Variables en vivo", permiso: "MONITOREO_CONSULTAR", icon: Activity, descripcion: "Temperatura, humedad del suelo y demás mediciones actuales." },
      { slug: "historial", label: "Historial y gráficos", permiso: "MONITOREO_CONSULTAR", icon: LineChart, descripcion: "Comportamiento de las mediciones a lo largo del tiempo." },
      { slug: "configuracion", label: "Rangos y alertas", permiso: "MONITOREO_CONFIGURAR", icon: SlidersHorizontal, descripcion: "Rangos aceptables de cada variable y alertas." },
    ],
  },
  {
    href: "/dashboard/postcosecha",
    label: "Postcosecha",
    modulo: "Postcosecha",
    descripcion: "Cosecha, trazabilidad QR, procesamiento, inventario y comercialización.",
    autor: "Cárdenas",
    icon: PackageCheck,
    secciones: [
      { slug: "cosecha", label: "Registro de cosecha", permiso: "POST_COSECHA", icon: Scale, descripcion: "Cosecha por lote y árbol: fecha, cantidad, peso, tamaño, calidad y pérdidas." },
      { slug: "qr", label: "Códigos QR", permiso: "POST_TRAZABILIDAD", icon: QrCode, descripcion: "Generar e imprimir los códigos QR de los productos para su trazabilidad." },
      { slug: "procesamiento", label: "Procesamiento", permiso: "POST_PROCESAMIENTO", icon: FlaskConical, descripcion: "Materia prima ingresada, pulpa obtenida y rendimiento del proceso." },
      { slug: "inventario", label: "Inventario", permiso: "POST_INVENTARIO", icon: Warehouse, descripcion: "Almacenamiento y productos disponibles." },
      { slug: "compras", label: "Compra de fruta", permiso: "POST_COMPRAS", icon: ShoppingCart, descripcion: "Pedidos de guanábana para procesamiento." },
      { slug: "comercializacion", label: "Comercialización", permiso: "POST_COMERCIALIZACION", icon: HandCoins, descripcion: "Clientes, pedidos, precios, ventas e ingresos." },
      { slug: "reportes", label: "Reportes", permiso: "POST_REPORTES", icon: BarChart3, descripcion: "Producción, pérdidas, almacenamiento, ventas y trazabilidad." },
    ],
  },
];

export const hrefSeccion = (modulo: ModuloSistema, seccion: SeccionModulo) =>
  `${modulo.href}/${seccion.slug}`;

/** Apartados del módulo que el usuario puede ver según sus permisos. */
export const seccionesVisibles = (modulo: ModuloSistema, permisos: Set<string>) =>
  modulo.secciones.filter((s) => permisos.has(s.permiso));
