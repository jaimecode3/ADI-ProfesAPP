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

- App con Ionic Vue + Capacitor en `frontend-ionic/` (proyecto blank independiente, no copia de `frontend/`); `@ionic/vue-router` (navegación en pila, `<ion-router-outlet>`), Pinia (estado), Axios (HTTP), alias `@` a `src/`; pruebas con Vitest; sin Element Plus (componentes `ion-*`, `toastController`/`alertController`)
- Pantallas (`frontend-ionic/src/pages/`): `TeacherListPage` (`/teachers`, principal pública), `TeacherDetailPage` (`/teachers/:id`, pública de solo lectura), `LoginPage` (`/login`)
- Estado compartido (Pinia, `frontend-ionic/src/stores/`): `session` (portado de web, `user`/`token`/`isAuthenticated`, aviso de caducidad, persistencia en `localStorage`); `teachers` (adaptado: `hasMore`/`loadingMore`/`moreError`/`refreshing`, `fetchNextPage` con append, `refreshTeachers` con backup ante fallo, `resetTeachers` al logout, detalle con `fetchTeacherById`)
- Acceso al backend (`frontend-ionic/src/services/`): portados sin cambios (`http.js` con `baseURL` de `VITE_API_BASE_URL`, `Bearer <token>`, errores `{ status, message }`; `authService`, `teacherService`); regla de capas: `pages/` y `components/` nunca llaman a la API directamente
- Navegación (`frontend-ionic/src/router/index.ts`): `/`→`/teachers`, listado y detalle públicos, `beforeEach` con `requiresAuth` conservado para futuras pantallas privadas, `replace` en login/logout; `TeacherListPage` auto-rellena (`ensureFilled`) si la pág.1 no llena la pantalla
- Configuración/entorno: `VITE_API_BASE_URL` en `.env` local (navegador `http://localhost:3000/api`, emulador `http://10.0.2.2:3000/api`); `capacitor.config.ts` (`webDir: dist`, `androidScheme: http`, `cleartext` para el backend http); despliegue con `cap sync` + `cap run android`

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