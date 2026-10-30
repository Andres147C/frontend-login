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
# Ajusta NEXT_PUBLIC_API_URL si tu backend-login corre en otra URL/puerto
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

## Módulos incrustados

Los módulos que tienen su propio proyecto se muestran dentro del panel con
`components/modulo-embebido.tsx` (iframe + postMessage: el shell les entrega
la sesión y el tema, y ellos pueden pedir cerrar sesión o navegar).

| Ruta | Proyecto | Variable |
|------|----------|----------|
| `/dashboard/usuarios` | frontend-estudiantes | `NEXT_PUBLIC_ESTUDIANTES_URL` |
| `/dashboard` (inicio) y `/dashboard/agronomia/<apartado>` | frontend-agronomia | `NEXT_PUBLIC_AGRONOMIA_URL` |
| `/dashboard/postcosecha/recepcion`, `historial`, `pedidos` y `despacho` | frontend-postcosecha | `NEXT_PUBLIC_POSTCOSECHA_URL` |

## Notificaciones

La campanita de la barra superior (`components/campanita.tsx`) muestra los avisos de todos los
módulos. Los lee de `GET /notificaciones` de backend-login cada 30 segundos y al volver a la
pestaña; al abrir uno lo marca como leído y lleva a su pantalla. Cualquier módulo genera avisos
insertando en la tabla `notificaciones` (`backend-login/sql/notificaciones.sql`).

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
