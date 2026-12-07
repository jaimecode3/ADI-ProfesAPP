# PROJECT_SPEC - Plataforma de Profesores Particulares (API REST)

## Descripción del Proyecto
Queremos hacer una app para la gestión de búsqueda y reserva de clases particulares con profesores calificados, posibilidad de filtrado y de visualiar historial de clases reservadas.

## Usuarios
- Usuario No Autenticado (Visitante): Puede explorar profesores, áreas y horarios disponibles.
- Usuario Autenticado (Alumno): Puede reservar clases, gestionar su perfil, consultar su historial y publicar reseñas.

## Recursos principales

Profesores, además de los usuarios alumnos de la aplicación.

## Recursos secundarios

Reservas (clases), Reseñas (valoraciones)

## Relación

Un profesor imparte varias áreas de enseñanza, en diferentes fechas. Un alumno puede crear muchas reservas(clases) con distintos profesores. Cada reserva finalizada puede tener una reseña del alumno.

## Funcionalidades principales

- Registro e inicio de sesión de usuarios (alumnos).
- Ver y editar el perfil del alumno.
- Listar profesores disponibles con filtros y paginación.
- Ver detalle de un profesor (horarios).
- Reservar un horario con un profesor.
- Consultar historial de clases realizadas y pendientes.


## Fuera de alcance

- Panel de gestión para el perfil de profesor.
- Pasarela de pago real.
- Chat en tiempo real.
- Notificaciones.
- Crear, editar y borrar reseñas de profesores.

## Frontend (SPA Vue 3) — implementado en las iteraciones 11–18

> Nota de alcance: el punto "Interfaz gráfica / Frontend (Todo)" del apartado anterior quedó sin efecto; el frontend se implementó en las iteraciones 11 a 18 con Vue 3 + Vite + Pinia + Axios + vue-router + Element Plus (`frontend/`, API en `VITE_API_BASE_URL`, por defecto `http://localhost:3000/api`).

- **11 (setup):** estructura `views/`, `components/`, `stores/`, `services/`; `http.js` inyecta `Authorization: Bearer <token>` y normaliza errores a `{ status, message }` (el 401 cierra sesión y avisa); `authService` (`login`/`logout`); `teacherService` (`list`, `search`, `get`, `create`, `update`, `remove`, `getSlots`); stores `session` (con persistencia en `localStorage`) y `teachers`; usuarios de prueba A (con datos) y B (sin datos).
- **12 (login/logout):** `LoginForm` con validación en cliente (vacío, formato de email); `NavBar` según sesión; cierre de sesión; restauración tras F5; redirección a la ruta original tras login (`?redirect=`).
- **13 (listado/detalle):** `TeacherList` con filtros, paginación de 6 por página y estados cargando/vacío/error con reintento; `TeacherDetail` con ficha, nivel educativo y sección pública de franjas horarias.
- **14 (crear/editar):** `TeacherForm` con errores junto a cada campo y límites (nombre ≤100, máx. 5 materias, nivel ≤30, descripción ≤100, precio ≥0); crear añade al listado, editar actualiza listado y detalle; Cancelar sale sin llamar al backend.
- **15 (eliminar/buscar):** borrado con modal de confirmación (cancelar no cambia nada), retroceso de página si queda vacía y limpieza del detalle; búsqueda por nombre/materia/nivel.
- **16 (permisos):** botones de editar/borrar solo para el creador del profesor (`canModify`/`canModifyTeacher`; el backend devuelve 403 si es ajeno); avisos para invitados; los avisos de creado/editado/error se conservan hasta cambiar de página.
- **17 (router/biblioteca):** rutas `/`, `/teachers/:id`, `/teachers/new`, `/teachers/:id/edit`, `/reservas`, `/login` y 404; guardias `requiresAuth` con vuelta al destino; filtros y página sincronizados en la URL; formularios, diálogos, avisos y paginación con Element Plus.
- **18 (reservas):** `reservaService` (`list`/`create`/`cancel` sobre `/api/reservas`); store `reservas` que enriquece cada reserva con nombre del profesor y fecha/hora (el backend incrusta `fecha_hora_inicio/fin`); `ReservaForm` con selector de franjas y botón deshabilitado mientras guarda; vista Mis reservas con estados, ID acortado, fecha compacta (`fecha hora-hora`) y modal de cancelación; al cancelar, la franja vuelve al listado.

## Frontend móvil (Ionic Vue) — iteraciones 21–23

> Proyecto nuevo en `frontend-ionic/` (plantilla blank de Ionic, no una copia de `frontend/`); stack Ionic Vue + `@ionic/vue-router` + Pinia + Axios + Capacitor; API en `VITE_API_BASE_URL` (`.env` local no versionado, `.env.example` versionado con explicación navegador vs emulador Android). Reglas: nada fuera del SPEC de la iteración activa, no tocar el backend ni `frontend/` web, pantallas/componentes nunca llaman a la API (solo servicios o stores), servicios y stores portados de `frontend/src/` con cambios mínimos.

- **21 (setup):** proyecto blank con `pages/`, `components/`, `stores/`, `services/`, `utils/` y router de Ionic; `http.js`/`authService`/`teacherService`/`reservaService` y stores `session`/`teachers`/`reservas` portados; pantalla inicial vacía de comprobación; arranque en navegador y en emulador contra el backend real; README con instalación, arranque, emulador y usuarios A/B; `AGENTS.md` con stack y reglas de trabajo.
- **22 (login/logout):** `LoginForm` (email con teclado de email, ver/ocultar contraseña, validación en cliente, botón deshabilitado con spinner, toast ante error con email conservado); `LoginPage`; `HomePage` provisional con nombre de usuario y logout en cabecera con confirmación (`alertController`); rutas `/login` (pública) y `/home` (privada, `requiresAuth` con `?redirect=`); navegación en pila con `replace` para no dejar privadas en el historial; token en `localStorage` (igual que web); estructura de rutas preparada para futuras tabs.
- **23 (listado/detalle):** `TeacherListPage` pública como pantalla principal (`/`→`/teachers`; `HomePage` eliminada): nombre en grande + materias, scroll infinito con append (`hasMore` por `total`, "No hay más profesores", auto-relleno `ensureFilled` si la pág.1 no llena pantallas altas), pull-to-refresh con vuelta a pág.1 (backup + toast ante fallo), estados carga/vacío/error con reintento y aviso con reintento al final de la lista; cabecera con usuario y Salir (o Entrar si invitado); `TeacherDetailPage` pública (`/teachers/:id`) de solo lectura con botón atrás de cabecera, carga por `id` (vale deep-link/recarga) y recarga al revisitar (`ionViewWillEnter`); al volver se conserva posición sin recargar; logout limpia listado y detalle (`resetTeachers`).