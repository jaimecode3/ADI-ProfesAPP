# Apartados extra realizados

Los dos apartados extra están **hechos** (1 punto cada uno):

## 1. Recurso secundario con navegación por tabs  (iteración 27)

- Segunda sección **«Mis reservas»** (el recurso secundario Reservas) integrada
  mediante barra de tabs inferior (`TabsPage`): tabs «Profesores» y «Mis reservas».
- Incluye **listado** de reservas del usuario (`MyBookingsPage`), **creación**
  (reservar una franja horaria desde el detalle del profesor, con confirmación;
  sin sesión lleva al login y vuelve al destino) y **borrado** (cancelar la
  reserva con confirmación; la franja vuelve a estar disponible).
- Cada tab mantiene su propia pila de navegación (al cambiar y volver se conserva
  pantalla y scroll) y el botón atrás es coherente dentro de cada sección: el
  detalle abierto desde reservas vuelve a «Mis reservas» y el abierto desde el
  listado vuelve a «Profesores» (`defaultHref` según la ruta de origen), con
  `replace` tras borrar para no recuperar pantallas inválidas.

## 2. PWA instalable y desplegada (iteración 28)

- **Manifest** (`vite-plugin-pwa`): nombre «App Profes», colores,
  `display: standalone`, `start_url`/`scope: /`, iconos 192/512/maskable y
  `apple-touch-icon`; instalable desde Chrome en el móvil.
- **Service worker** con precaché solo de estáticos (html/js/css/iconos); la API
  nunca se cachea (`NetworkOnly` para `/api`), sin datos viejos ni de otro usuario.
- **Desplegada en HTTPS**: PWA en Netlify (`https://jaimeprofesapp.netlify.app`,
  con fallback SPA) y backend en Render (`https://app-profes-api.onrender.com/api`).
- **Sin conexión (definido en la SPEC de la it. 28 y comprobado en emulador
  Android, no solo en navegador de escritorio):** la app arranca desde caché,
  muestra la banda «Sin conexión» y el error con Reintentar en las pantallas de
  datos (nunca la pantalla de error del navegador); crear/editar/borrar/reservar/
  cancelar se bloquean con aviso y sin perder lo escrito; al recuperar la
  conexión la banda desaparece sola. Verificado instalado en el emulador (modo
  avión) y con tests (`frontend-ionic/tests/unit/offlineBanner.spec.ts`,
  `httpOffline.spec.ts`); recorrido completo en emulador en la it. 29
  (`29-recorrido-emulador.mp4`).
