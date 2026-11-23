# ARCHITECTURE

## Backend

- API REST con Node.js y Express
- La autenticación se hará con tokens JWT
- Validaciones con middlewares de Express
- Pruebas automatizadas con Jest y Supertest

## Frontend

- SPA con Vue 3 + Vite, Pinia (estado), Axios (HTTP), vue-router (navegación) y Element Plus (UI); alias `@` a `src/`; pruebas con Vitest
- Vistas principales (`frontend/src/views/`): `TeacherListView` (`/`), `TeacherDetailView` (`/teachers/:id`), `TeacherCreateView` (`/teachers/new`, requiere sesión), `TeacherEditView` (`/teachers/:id/edit`, requiere sesión y dueño), `MyBookingsView` (`/reservas`, requiere sesión), `LoginView` (`/login`), `NotFoundView` (404)
- Componentes principales (`frontend/src/components/`): `NavBar`, `TeacherList` (filtros, paginación de 6, estados), `TeacherDetail` (ficha, franjas, reserva), `TeacherForm` (validación inline), `LoginForm`, `ReservaForm` (selector de franjas); `frontend/src/utils/formatSlot.js` (formato compacto `fecha hora-hora`)
- Estado compartido (Pinia, `frontend/src/stores/`): `session` (`user`, `token`, `isAuthenticated`, aviso de sesión caducada, persistencia en `localStorage`); `teachers` (listado/total/página, detalle, franjas con `fetchTeacherSlots`/`removeSlot`, `saving`/`saveError`/`feedbackMessage`); `reservas` (`fetchMyReservas` con enriquecimiento, `createReserva`, `cancelReserva`)
- Acceso al backend (`frontend/src/services/`): `http.js` con `baseURL` de `VITE_API_BASE_URL`, interceptor que inyecta `Bearer <token>` y normaliza errores a `{ status, message }` (el 401 limpia la sesión); `authService`, `teacherService` y `reservaService` separan las llamadas HTTP de los stores
- Navegación (`frontend/src/router/index.js`): historial HTML5, guard `beforeEach` con `meta.requiresAuth` que redirige a `/login?redirect=...`, filtros y página sincronizados en la query; `App.vue` monta `<router-view>` y limpia los avisos al cambiar de página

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