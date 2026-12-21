# ARCHITECTURE

## Backend

- API REST con Node.js y Express
- La autenticación se hará con tokens JWT
- Validaciones con middlewares de Express
- Pruebas automatizadas con Jest y Supertest

## Frontend web

- SPA con Vue 3 + Vite, Pinia (estado), Axios (HTTP), vue-router (navegación) y Element Plus (UI); alias `@` a `src/`; pruebas con Vitest
- Vistas principales (`frontend/src/views/`): `TeacherListView` (`/`), `TeacherDetailView` (`/teachers/:id`), `TeacherCreateView` (`/teachers/new`, requiere sesión), `TeacherEditView` (`/teachers/:id/edit`, requiere sesión y dueño), `MyBookingsView` (`/reservas`, requiere sesión), `LoginView` (`/login`), `NotFoundView` (404)
- Componentes principales (`frontend/src/components/`): `NavBar`, `TeacherList` (filtros, paginación de 6, estados), `TeacherDetail` (ficha, franjas, reserva), `TeacherForm` (validación inline), `LoginForm`, `ReservaForm` (selector de franjas); `frontend/src/utils/formatSlot.js` (formato compacto `fecha hora-hora`)
- Estado compartido (Pinia, `frontend/src/stores/`): `session` (`user`, `token`, `isAuthenticated`, aviso de sesión caducada, persistencia en `localStorage`); `teachers` (listado/total/página, detalle, franjas con `fetchTeacherSlots`/`removeSlot`, `saving`/`saveError`/`feedbackMessage`); `reservas` (`fetchMyReservas` con enriquecimiento, `createReserva`, `cancelReserva`)
- Acceso al backend (`frontend/src/services/`): `http.js` con `baseURL` de `VITE_API_BASE_URL`, interceptor que inyecta `Bearer <token>` y normaliza errores a `{ status, message }` (el 401 limpia la sesión); `authService`, `teacherService` y `reservaService` separan las llamadas HTTP de los stores
- Navegación (`frontend/src/router/index.js`): historial HTML5, guard `beforeEach` con `meta.requiresAuth` que redirige a `/login?redirect=...`, filtros y página sincronizados en la query; `App.vue` monta `<router-view>` y limpia los avisos al cambiar de página

## Frontend móvil (Ionic)

- App con Ionic Vue + Capacitor en `frontend-ionic/` (proyecto blank independiente, no copia de `frontend/`); `@ionic/vue-router` (navegación en pila, `<ion-router-outlet>`), Pinia (estado), Axios (HTTP), alias `@` a `src/`; PWA con `vite-plugin-pwa` (service worker registrado en `src/main.ts`, solo en producción; la API nunca se cachea); pruebas con Vitest; sin Element Plus (componentes `ion-*`, `toastController`/`alertController`)
- Pantallas (`frontend-ionic/src/pages/`): `TeacherListPage` (`/tabs/teachers`, principal pública), `TeacherDetailPage` (`/tabs/teachers/:id`, pública, con editar/borrar/reservar si hay sesión y dueño), `TeacherFormPage` (`/tabs/teachers/new` crear y `/tabs/teachers/:id/edit` editar, requieren sesión), `MyBookingsPage` (`/tabs/reservas`, requiere sesión), `LoginPage` (`/login`); tabs en `TabsPage`
- Componentes principales (`frontend-ionic/src/components/`): `LoginForm` (validación de email/contraseña, teclado email, ver/ocultar contraseña, toast ante error); `TeacherForm` (mismo formulario para crear/editar: errores por campo de `utils/validateTeacher.js`, filas de horarios máx. 5, `isDirty`/`markClean` para el descarte al salir); `OfflineBanner` (banda global «Sin conexión» montada en `App.vue`, activa por `navigator.onLine`, eventos `offline`/`online` y eventos `app:offline`/`app:online` que emite `http.js`)
- Estado compartido (Pinia, `frontend-ionic/src/stores/`): `session` (portado de web sin cambios —`user`/`token`/`isAuthenticated`, aviso de caducidad, persistencia en `localStorage`—); `teachers` (adaptado: `hasMore`/`loadingMore`/`moreError`/`refreshing`, `fetchNextPage` con append, `refreshTeachers` con backup ante fallo, `resetTeachers` al logout, detalle con `fetchTeacherById`, `filters` nombre/materia/nivel con `setFilters`/`clearFilters`, altas/ediciones/borrados que actualizan `items`/`selectedTeacher`); `reservas` (adaptado: `fetchMyReservas` con enriquecimiento nombre+fecha, paginación en cliente `visibleItems`/`fetchNextReservasPage`, `createReserva` con prepend y `removeSlot`, `cancelReserva` con refresco de slots del detalle, `resetReservas`)
- Acceso al backend (`frontend-ionic/src/services/`): `http.js` (`baseURL` de `VITE_API_BASE_URL`, `Bearer <token>`, errores `{ status, message }`, el 401 limpia la sesión; desde la it. 28 rechaza en cliente cualquier petición sin conexión con `{ status: 0 }` y emite `app:offline`/`app:online`); `authService`, `teacherService` y `reservaService` portados de la web separando las llamadas HTTP de los stores; regla de capas: `pages/` y `components/` nunca llaman a la API directamente (solo servicios o stores, verificado por grep en la it. 29)
- Navegación (`frontend-ionic/src/router/index.ts`): `/`→`/tabs/teachers`; `TabsPage` con dos tabs (Profesores y Mis reservas), cada uno con su propio `ion-router-outlet` y pila, de modo que al cambiar de tab se conserva la pantalla y su scroll; listado y detalle públicos, reservas/crear/editar con `beforeEach` `requiresAuth` (vuelta al destino con `?redirect=`); `replace` en login/logout y tras crear/editar/borrar para no dejar pantallas privadas ni el detalle borrado en la pila; `TeacherListPage` auto-rellena (`ensureFilled`) si la pág.1 no llena la pantalla
- Configuración/entorno: `VITE_API_BASE_URL` en `.env` local (navegador `http://localhost:3000/api`, emulador `http://10.0.2.2:3000/api`); `capacitor.config.ts` (`webDir: dist`, `androidScheme: http`, `cleartext` para el backend http); despliegue con `cap sync` + `cap run android`

### Actualización de pantallas cacheadas (pila de navegación de Ionic)

- Problema: con `@ionic/vue-router`, `ion-router-outlet` conserva en memoria las pantallas anteriores de la pila (también las de cada tab). Al volver a una pantalla ya visitada **no se vuelve a montar**, así que `mounted()` no se re-ejecuta y un listado o detalle cacheado seguiría mostrando los datos antiguos tras crear, editar o borrar. Por eso la carga no puede depender solo de `mounted()`.
- Solución combinada (estado compartido en Pinia + hooks del ciclo de vida de Ionic), en las páginas con Options API Ionic reconoce `ionViewWillEnter` como hook que se dispara **cada vez que la pantalla entra a mostrarse**, también si retorna desde la caché:
  - `TeacherDetailPage` (`frontend-ionic/src/pages/TeacherDetailPage.vue`): `ionViewWillEnter` llama a `load()`, que siempre relanza `fetchTeacherById` + `fetchTeacherSlots` en el store `teachers`. Al volver desde editar, el detalle se recarga del servidor (los montajes iniciales usan también `mounted()` con la misma carga).
  - `MyBookingsPage` (`frontend-ionic/src/pages/MyBookingsPage.vue`): `ionViewWillEnter` siempre relanza `loadReservas()` → `fetchMyReservas()` en el store `reservas` (salvo que ya esté cargando, en cuyo caso solo `ensureFilled()`), de modo que una reserva recién creada en el detalle aparece al entrar en el listado.
  - `TeacherListPage` (`frontend-ionic/src/pages/TeacherListPage.vue`): `ionViewWillEnter` **no** refetch incondicional, sino `syncFromStore()` (sincroniza buscador/filtros desde `teachersStore.filters`), `ensureFilled()` (rellena páginas si la pantalla cacheada no llena el viewport) y `checkSessionExpired()` (si hubo un 401, limpia sesión y stores con reset, toast y recarga). La visibilidad de altas/ediciones/borrados en la lista cacheada se garantiza con las mutaciones del store `teachers` (abajo), porque la lista es reactiva a `items`: al cambiar el store, la pantalla cacheada se repinta sin remontar. El `mounted()` solo carga la primera página si `items` está vacío.
- Propagación de cambios desde los stores (la pantalla cacheada lee siempre del mismo Pinia, nunca de una copia local):
  - `createTeacher` (`frontend-ionic/src/stores/teachers.js`): prepend del profesor creado en `items` y `total += 1` (con filtros activos, `fetchTeachers(1)` para respetar el filtrado).
  - `updateTeacher`: fusiona el profesor editado en `selectedTeacher` y lo mapea sobre `items` (con filtros activos, `fetchTeachers(1)` por si entra/sale del resultado). Además el detalle al retornar refetchea (ver arriba), doble garantía.
  - `deleteTeacher`: limpia `selectedTeacher` si era el borrado, lo filtra de `items`, decrementa `total` y recalcula `hasMore` conservando la posición del scroll infinito (si queda vacío habiendo más en servidor, recarga la pág. 1; con filtros, `fetchTeachers(1)`).
  - `createReserva` (`frontend-ionic/src/stores/reservas.js`): prepend de la reserva enriquecida en `reservas.items` y `teachers.removeSlot(id_disponibilidad)` para que la franja deje de ofrecerse en el detalle cacheado; al entrar en `MyBookingsPage` además se refetchea todo (defensa ante el prepend local, que podría enmascarar el resto de reservas).
  - `cancelReserva`: filtra la reserva de `items` y, si el detalle de ese profesor está cacheado con sus slots, relanza `fetchTeacherSlots` para que la franja vuelva a estar disponible.
- Navegación tras mutar (`TeacherFormPage`/`TeacherDetailPage`): tras crear se hace `router.replace('/tabs/teachers')`, tras editar `router.replace('/tabs/teachers/:id')` y tras borrar `router.replace(<listado o reservas según origen>)`. El `replace` evita que la pantalla de formulario/detalle quede en la pila y, en el detalle destino, `ionViewWillEnter` relanza la carga; en el listado destino mandan las mutaciones del store.
- Excepciones/límites: `TeacherFormPage` carga el profesor a editar en `mounted()`/`loadTeacher()` (guardado por `loadedId` para no repetir) y usa `ionViewDidEnter`/`ionViewWillLeave` solo para registrar/quitar el listener del botón atrás de Capacitor (`@capacitor/app`), no para refrescar datos; el refresco al volver lo hacen listado y detalle. Al cerrar sesión o caducar, `resetTeachers()`/`resetReservas()` vacían los stores para que ninguna pantalla cacheada muestre datos privados obsoletos.

### Relación con el frontend web de la práctica 4 (`frontend/`)

- **Qué se reutiliza tal cual:** los servicios (`authService`, `teacherService`, `reservaService` y la base de `http.js`: `baseURL` por env, `Bearer`, errores `{ status, message }`, 401 que limpia la sesión), el store `session` (idéntico, incluida la persistencia en `localStorage`) y las utilidades (`formatSlot.js`); las reglas de validación y límites del profesor viven en el móvil en `utils/validateTeacher.js` (en la web están dentro de `TeacherForm`).
- **Qué se porta adaptado:** los stores `teachers` y `reservas` conservan la lógica de la web (enriquecimiento de reservas con nombre/fecha, mutaciones del listado) pero cambian la paginación (scroll infinito con append y pull-to-refresh en vez de paginación de 6 con botones), los filtros (en el store, no sincronizados en la query como en la web) y los resets al logout/401; los formularios `LoginForm` y `TeacherForm` se reescriben con componentes `ion-*` (teclados por `type`/`inputmode`, `ion-select` de nivel, filas de horarios) sobre las mismas reglas; `validateTeacher.js` se extrae a utilidades para poder testearla sin montar la web.
- **Qué cambia por ser móvil:** las vistas de la web (`views/`, una por ruta con `<router-view>`) pasan a páginas Ionic (`pages/`) dentro de tabs con pila propia por tab y hooks `ionViewWillEnter` para refrescar las pantallas cacheadas (ver la sección anterior); Element Plus y sus mensajes/el-* pasan a `ion-*` con `toastController`/`alertController` y FAB; el botón atrás de hardware de Capacitor solo existe en el formulario (registro en `ionViewDidEnter`, retirada en `ionViewWillLeave`); la web no tiene `OfflineBanner` ni PWA (la banda sin conexión y el service worker son propios del móvil, it. 28), y en la web `ReservaForm` elige franja en un diálogo mientras que en el móvil se reserva pulsando la franja en el detalle. La regla de capas es la misma en ambos: pantallas/componentes nunca llaman a la API, solo servicios o stores.

## Colecciones / Tablas

### usuarios
Campos:
- id
- password_hash
- nombre
- nivel_educativo
- preferencias

### profesores
Campos:
- id
- nombre
- biografia
- nivel_educativo_imparte
- temática_imparte
- precio_hora

### disponibilidad
Campos:
- id
- id_profesor
- fecha_hora_inicio
- fecha_hora_fin
- disponible

### reservas
Campos:
- id
- id_usuario
- id_profesor
- id_disponibilidad
- estado

### resenas
Campos:
- id
- id_reserva
- id_usuario
- id_profesor
- puntuacion
- comentario

## Rutas principales de la API REST

- /api/auth/register
- /api/auth/login
- /api/usuarios/:id
- /api/profesores
- /api/profesores/:id
- /api/reservas
- /api/reservas/:id
- /api/profesores/:profeid/resenas
- /api/profesores/:profeid/resenas/:resenaid

## Estructura de carpetas

- src/controllers: lógica de los endpoints
- src/middlewares: autenticación JWT y validaciones
- src/models: acceso a datos
- src/routes: definición de rutas HTTP
- tests/: pruebas automatizadas HTTP
- frontend/src/router: rutas SPA y guardias de sesión
- frontend/src/views: pantallas asociadas a rutas
- frontend/src/components: piezas de UI reutilizables
- frontend/src/stores: estado compartido con Pinia
- frontend/src/services: cliente HTTP y acceso al backend
- frontend/src/utils: utilidades de formato
- frontend/tests/: pruebas automatizadas con Vitest
- frontend-ionic/src/router: rutas Ionic y guardias de sesión
- frontend-ionic/src/pages: pantallas asociadas a rutas
- frontend-ionic/src/components: piezas de UI reutilizables
- frontend-ionic/src/stores: estado compartido con Pinia
- frontend-ionic/src/services: cliente HTTP y acceso al backend
- frontend-ionic/tests/unit: pruebas automatizadas con Vitest