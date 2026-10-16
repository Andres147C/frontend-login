# frontend-login

Interfaz de autenticación (login, recuperación de contraseña) y layout/menú
del dashboard, construida con **Next.js 16** + Tailwind v4. Consume la API
de `backend-login`.

## Requisitos

- Node.js 18+
- Yarn

## Instalación

```bash
yarn install
cp .env.local.example .env.local
# Ajusta las URL de backend-login y backend-estudiantes si usas otros puertos
yarn dev
```

Por defecto corre en `http://localhost:3000`.

> Asegúrate de que `backend-login` esté corriendo en `http://localhost:3001`
> (o el puerto que definas) y que la base PostgreSQL esté creada con
> `yarn setup` desde el proyecto `../database`.

## Rutas

| Ruta                  | Descripción                                             |
|------------------------|----------------------------------------------------------|
| `/`                    | Inicio de sesión (RUC/cédula + contraseña)               |
| `/forgot-password`     | Solicitar enlace de recuperación por correo              |
| `/reset-password?token=…` | Establecer nueva contraseña desde el enlace del correo |
| `/primer-ingreso`      | Cambio de contraseña obligatorio en el primer acceso     |
| `/dashboard`           | Panel principal (protegido, requiere sesión)              |
| `/dashboard/perfil`    | Datos del usuario autenticado                             |
| `/dashboard/*`         | Módulos de negocio (lotes, plantas, sensores, tareas…)   |

## Gestión agronómica

Las pantallas del módulo de García se conectan a `backend-estudiantes`
(`NEXT_PUBLIC_ESTUDIANTES_API_URL`), que necesita las tablas de
`backend-estudiantes/sql/gestion_agronomica.sql`.

| Ruta | Permiso | Descripción |
|------|---------|-------------|
| `/dashboard` | `AGRO_DASHBOARD` | Panel de decisiones rápidas: alertas, indicadores, agenda de hoy y mañana, carga de la semana y estado de los lotes. Sin ese permiso (estudiantes) muestra «Mis tareas». |
| `/dashboard/agronomia/calendario` | `AGRO_ACTIVIDADES` | Calendario por mes, semana y día; nueva actividad con insumos, repetición y asignación a un curso o a estudiantes; arrastrar para reprogramar; sugerencias según la edad del lote y el mes. |
| `/dashboard/agronomia/lotes` | `AGRO_LOTES` | Lotes con etapa (plantado o terreno en preparación), edad (fecha de siembra o edad estimada) y número de árboles; dashboard de cada lote. |
| `/dashboard/agronomia/insumos` | `AGRO_INSUMOS` | Stock, entradas, ajustes, lo planificado en 7 días y lo usado en el mes. |
| `/dashboard/agronomia/cursos` | `AGRO_CURSOS` | Cursos del docente y estudiantes inscritos. |
| `/dashboard/agronomia/recomendaciones` | `AGRO_RECOMENDACIONES` | Reglas por edad del cultivo y mes que generan las sugerencias. |

## Paleta de colores

**Modo claro**

| Uso                  | Color     |
|-----------------------|-----------|
| Color principal        | `#2E7D32` |
| Color secundario       | `#43A047` |
| Éxito                  | `#66BB6A` |
| Fondo principal        | `#F8FAFC` |
| Cards                  | `#FFFFFF` |
| Texto principal        | `#1F2937` |
| Texto secundario       | `#6B7280` |
| Bordes                 | `#E5E7EB` |
| Error                  | `#E53935` |
| Advertencia            | `#F9A825` |
| Información            | `#1976D2` |

**Modo oscuro** (derivada de la misma identidad, ver `app/globals.css`,
clase `.dark`): fondo `#0B1210`, cards `#121B17`, texto principal `#E5E9E7`,
texto secundario `#94A3B8`, bordes `#24332C`, con los colores de marca
aclarados (`#4CAF50`, `#66BB6A`, `#81C784`, `#EF5350`, `#FBC02D`, `#42A5F5`)
para mantener buen contraste sobre fondo oscuro.

El botón en la esquina superior derecha de cada pantalla pública alterna
entre modo claro/oscuro (persistido automáticamente por `next-themes`).

## Notas

- El middleware (`proxy.ts`) protege `/dashboard/*` y redirige a `/` si no
  hay sesión; y redirige `/` → `/dashboard` si ya hay una sesión activa.
- El menú lateral del dashboard filtra los módulos visibles según el `rol`
  del usuario autenticado (`ADMINISTRADOR`, `AGRICULTOR`, `TECNICO`,
  `SUPERVISOR`, `CLIENTE`).
- Los módulos de negocio (`lotes`, `plantas`, `sensores`, `tareas`,
  `inventario`) están como placeholders listos para conectarse a las
  tablas correspondientes de `guanabana3`.

## Integración con `frontend-estudiantes`

La opción **"Usuarios"** del menú lateral (solo visible para
`ADMINISTRADOR`) ya **no** es una página interna: es un botón que te
redirige a `NEXT_PUBLIC_ESTUDIANTES_URL` (proyecto aparte,
`frontend-estudiantes`), adjuntando el token de sesión actual como
`?token=...` en la URL. Así el otro proyecto no te pide iniciar sesión
de nuevo.

`frontend-estudiantes` muestra el **mismo sidebar** (menú anclado): desde
ahí, las demás opciones (Dashboard, Lotes, Plantas...) te devuelven aquí
de la misma forma, con `?token=...` en la URL. `proxy.ts` deja pasar esa
petición aunque todavía no haya cookie, y `app/dashboard/layout.tsx`
reconstruye la sesión llamando a `GET /auth/me` en `backend-login` antes
de limpiar la URL. Resultado: aunque son proyectos separados, la
navegación se siente continua en ambos sentidos.

Ver el README de `frontend-estudiantes` y `backend-estudiantes` para el
detalle completo de cómo se comparte la sesión.
