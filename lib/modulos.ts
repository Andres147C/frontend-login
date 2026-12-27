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
  ListTodo,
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
  Truck,
  HandCoins,
  Package,
  GraduationCap,
  Lightbulb,
  Sprout,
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
  /** El proyecto no tiene interfaz web: no se muestra en el menú ni en el buscador. */
  sinWeb?: boolean;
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
      { slug: "seguimiento", label: "Seguimiento", permiso: "AGRO_ACTIVIDADES", icon: ListTodo, descripcion: "Las tareas asignadas y cómo va cada estudiante: sin empezar, en proceso, vencidas o terminadas." },
      { slug: "resultados", label: "Resultados", permiso: "AGRO_ACTIVIDADES", icon: ListChecks, descripcion: "Lo que registraron los estudiantes al terminar sus tareas, para validarlo o anularlo." },
      { slug: "lotes", label: "Lotes y plantas", permiso: "AGRO_LOTES", icon: MapIcon, descripcion: "Terrenos con su mapa de lotes y plantas: etapa, edad y estado de cada árbol, con su historial." },
      { slug: "sensores", label: "Sensores", permiso: "MONITOREO_CONSULTAR", icon: Activity, descripcion: "Temperatura, humedad y pH de las estaciones de cada lote, con su historial (solo lectura)." },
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
    descripcion: "Rendimiento y estado del cultivo por planta y lote.",
    autor: "Mera",
    icon: ClipboardList,
    secciones: [
      { slug: "rendimiento", label: "Rendimiento", permiso: "PROD_RENDIMIENTO", icon: TrendingUp, descripcion: "Rendimiento por planta y lote, y reportes en PDF/Excel." },
      { slug: "estado", label: "Estado del cultivo", permiso: "PROD_RENDIMIENTO", icon: Sprout, descripcion: "Sanidad, condiciones ambientales e insumos aplicados de cada lote, junto a su producción." },
    ],
  },
  {
    href: "/dashboard/fitosanitario",
    label: "Fitosanitario",
    modulo: "Fitosanitario",
    descripcion: "Enfermedades, plagas, tratamientos y chatbot especializado.",
    autor: "Abad",
    icon: Bug,
    sinWeb: true,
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
    sinWeb: true,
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
    descripcion: "Recepción de la fruta, trazabilidad QR, procesamiento, inventario y comercialización.",
    autor: "Cárdenas",
    icon: PackageCheck,
    secciones: [
      { slug: "recepcion", label: "Recepción de fruta", permiso: "POST_COSECHA", icon: Scale, descripcion: "Cosechas finalizadas en gestión agronómica y registro de la fruta recibida: peso, tamaño, calidad y pérdidas." },
      { slug: "historial", label: "Historial de recepciones", permiso: "POST_COSECHA", icon: History, descripcion: "Fruta recibida por lote, planta y fecha, con la cosecha de la que proviene." },
      { slug: "qr", label: "Códigos QR", permiso: "POST_TRAZABILIDAD", icon: QrCode, descripcion: "Código QR de cada lote de producto con su lote, fecha de cosecha, peso y clasificación." },
      { slug: "procesamiento", label: "Procesamiento", permiso: "POST_PROCESAMIENTO", icon: FlaskConical, descripcion: "Pulpado de la fruta recibida: materia prima, pulpa obtenida, rendimiento y envasado en productos." },
      { slug: "inventario", label: "Inventario", permiso: "POST_INVENTARIO", icon: Warehouse, descripcion: "Productos de pulpa, existencias y movimientos de entrada y salida." },
      { slug: "pedidos", label: "Pedir fruta", permiso: "POST_COMPRAS", icon: ShoppingCart, descripcion: "Alimentos solicita guanábana a Agropecuaria para sus prácticas de procesamiento y sigue el estado del pedido." },
      { slug: "despacho", label: "Solicitudes de fruta", permiso: "POST_DESPACHO", icon: Truck, descripcion: "Pedidos de Alimentos: aprobarlos, rechazarlos y entregar la fruta recibida (también por partes)." },
      { slug: "comercializacion", label: "Ventas", permiso: "POST_COMERCIALIZACION", icon: HandCoins, descripcion: "Ventas de pulpa: productos que se sacan del congelador, unidades vendidas y lo recaudado." },
      { slug: "reportes", label: "Reportes", permiso: "POST_REPORTES", icon: BarChart3, descripcion: "Producción, pérdidas, almacenamiento, ventas y trazabilidad." },
    ],
  },
];

export const hrefSeccion = (modulo: ModuloSistema, seccion: SeccionModulo) =>
  `${modulo.href}/${seccion.slug}`;

/** Apartados del módulo que el usuario puede ver según sus permisos. */
export const seccionesVisibles = (modulo: ModuloSistema, permisos: Set<string>) =>
  modulo.secciones.filter((s) => permisos.has(s.permiso));
