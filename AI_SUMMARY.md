# AI_SUMMARY

## Herramientas usadas

- Claude Sonnet 4.6 (Thinking) y Gemini Flash 3.7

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

## Uso de la IA

- Generación de modelos, controladores y rutas a partir de las specs de cada iteración.
- Propuesta de estructura de carpetas (`src/models`, `src/controllers`, `src/routes`, `src/middlewares`).
- Generación de tests automatizados por iteración.
- Resolución de errores y ajuste de validaciones.

## Partes modificadas manualmente

- Corrección de rutas de la API para cumplir los estándares de la práctica (e.g. añadir `/:id` donde faltaba).
- Delimitación del alcance y descarte de funcionalidades fuera de scope (frontend, reseñas, pagos).
- Elección de la pila tecnológica y nombres de colecciones del JSON.

## Problemas encontrados con la IA

- Propuso rutas incompletas (p. ej. `/api/reservas` sin su variante `/:id`), requiriendo corrección manual.
- Tendencia a ampliar el alcance sugiriendo funcionalidades no solicitadas en cada iteración.

## Valoración personal

La IA aceleró bastante la implementación incremental, generando código funcional correcto y tests completos en cada iteración. Requirió eso si supervisión constante para mantener el alcance, corregir algunas rutas y validar que la lógica de negocio (disponibilidad, autorización JWT, etc.) era correcta.