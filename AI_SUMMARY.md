# AI_SUMMARY

## Herramientas usadas

- Claude Sonnet 4.6 (Thinking) y Gemini Flash 3.7
- Asistente de código (OpenCode) con modelo Muse Spark para la parte nueva del frontend (iteraciones 11–18)

## Resultado del proyecto

API REST backend para una plataforma de reservas con profesores particulares, construida con **Node.js + Express** y almacenamiento en fichero JSON (`data/database.json`). Implementada en 7 iteraciones incrementales, cada una con su plan, spec y tests automatizados (Jest + Supertest).

### Iteraciones completadas

| # | Iteración | Endpoints principales |
|---|-----------|----------------------|
| 01 | Setup inicial: autenticación JWT, registro/login de usuarios | `POST /api/auth/register`, `POST /api/auth/login` |
| 02 | Listado y detalle de profesores | `GET /api/profesores`, `GET /api/profesores/:id` |
| 03 | Búsqueda y filtrado de profesores | `GET /api/profesores?nombre=&materia=&nivel_educativo=` |
| 04 | Crear y editar profesores (requiere JWT) | `POST /api/profesores`, `PUT /api/profesores/:id` |
| 05 | Borrar profesor (requiere JWT) | `DELETE /api/profesores/:id` |
| 06 | Crear y listar reservas (requiere JWT) | `POST /api/reservas`, `GET /api/reservas` |
| 07 | Cancelar reservas propias (requiere JWT) | `DELETE /api/reservas/:id` |

Frontend SPA con **Vue 3 + Vite + Pinia + Axios + vue-router + Element Plus** (`frontend/`), implementado en 8 iteraciones con tests automatizados (Vitest, 86 tests en verde).

### Iteraciones frontend completadas

| # | Iteración | Contenido principal |
|---|-----------|---------------------|
| 11 | Setup frontend: estructura, cliente HTTP, servicios base y stores | `services/http.js`, `authService`, `teacherService`, stores `session`/`teachers` |
| 12 | Login/logout con persistencia de sesión y aviso de sesión caducada | `LoginForm`, `NavBar`, `sessionStore` |
| 13 | Listado (paginación de 6, filtros, estados) y detalle con franjas públicas | `TeacherList`, `TeacherDetail` |
| 14 | Crear/editar profesor con validación inline y límites | `TeacherForm` (nombre ≤100, máx. 5 materias, nivel ≤30, descripción ≤100) |
| 15 | Eliminar con confirmación y buscar | modales, `fetchTeachers`, `deleteTeacher` |
| 16 | Permisos por dueño y avisos persistentes hasta cambiar de página | `canModify`, 403 del backend, watcher de ruta en `App.vue` |
| 17 | Router con guardias y biblioteca Element Plus | rutas, `requiresAuth`, 404, query sincronizada |
| 18 | Reservas: franjas, formulario, Mis reservas y cancelación | `reservaService`, store `reservas`, `ReservaForm`, `MyBookingsView` |

## Uso de la IA

- Generación de modelos, controladores y rutas a partir de las specs de cada iteración.
- Propuesta de estructura de carpetas (`src/models`, `src/controllers`, `src/routes`, `src/middlewares`).
- Generación de tests automatizados por iteración.
- Resolución de errores y ajuste de validaciones.
- En el frontend: generación de componentes, vistas, stores Pinia y servicios a partir de las specs (11–18); enriquecimiento de reservas en el cliente; tests Vitest por iteración más tests transversales (`recorrido_completo`, propiedad y cancelaciones); redacción de pasos manuales repetibles en los 15 test plans.

## Partes modificadas manualmente

- Corrección de rutas de la API para cumplir los estándares de la práctica (e.g. añadir `/:id` donde faltaba).
- Delimitación del alcance y descarte de funcionalidades fuera de scope (frontend, reseñas, pagos).
- Elección de la pila tecnológica y nombres de colecciones del JSON.
- En el frontend: decisión de autoría de profesores (`id_usuario`, botones solo para el creador y 403 en backend); paginación de 6 y límites de validación; seed con 3–6 franjas por profesor; formato compacto de fechas; avisos persistentes hasta cambiar de página; corrección de tildes con doble codificación en los docs; compatibilidad con tests antiguos.

## Problemas encontrados con la IA

- Propuso rutas incompletas (p. ej. `/api/reservas` sin su variante `/:id`), requiriendo corrección manual.
- Tendencia a ampliar el alcance sugiriendo funcionalidades no solicitadas en cada iteración.
- En el frontend: llamó a un método inexistente del servicio (`getTeacherById`) y emitió el objeto en vez del id al navegar a edición; los scripts para editar ficheros provocaron tildes doblemente codificadas y un bloque CSS duplicado; dio por buenos cachés de franjas sin cubrir la reutilización del componente de detalle.

## Valoración personal

La IA aceleró bastante la implementación incremental, generando código funcional correcto y tests completos en cada iteración. Requirió eso si supervisión constante para mantener el alcance, corregir algunas rutas y validar que la lógica de negocio (disponibilidad, autorización JWT, etc.) era correcta.

En la parte del frontend mantuvo el mismo ritmo: componentes, stores y tests coherentes con las specs y verificación extremo a extremo del flujo de reservas, aunque hizo falta revisar a bajo nivel los ficheros tocados por scripts (codificación, duplicados) y los casos de refresco de datos tras reservar/cancelar.