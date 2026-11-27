# Contexto para el agente (repo App Profes)

## Stack

- **Backend** (`src/`, raíz): Node.js + Express, JWT, persistencia en JSON. Tests con Jest + Supertest.
- **Frontend web** (`frontend/`, práctica 4): Vue 3 + Vite + Pinia + Axios + vue-router + Element Plus. Tests con Vitest.
- **Frontend móvil** (`frontend-ionic/`, desde iteración 21): Ionic Vue + `@ionic/vue-router` + Pinia + Axios + Capacitor. Proyecto nuevo desde plantilla blank, no copia de `frontend/`.

## Estructura del frontend móvil (`frontend-ionic/src/`)

- `pages/`: pantallas asociadas a rutas (de momento `HomePage.vue` vacía).
- `components/`: piezas de UI reutilizables.
- `stores/`: estado compartido Pinia (`session`, `teachers`, `reservas`).
- `services/`: acceso al backend (`http`, `authService`, `teacherService`, `reservaService`).
- `utils/`: utilidades (`formatSlot.js`).
- `router/`: router de Ionic (`createRouter` de `@ionic/vue-router`).

## Reglas de trabajo

1. **No implementar nada fuera del SPEC de la iteración activa** (`iterations/`). Si algo no está en Requisitos, no se hace.
2. **No tocar el backend sin avisar**: `src/`, `data/seed.js` y `tests/` del backend solo se modifican con permiso explícito. Lo mismo vale para `frontend/` (práctica 4): no modificarlo al trabajar en `frontend-ionic/`.
3. **Regla de capas**: pantallas (`pages/`) y componentes (`components/`) nunca llaman a la API directamente (nada de `axios`/`fetch`/`/api` fuera de `services/`); usan los servicios o los stores.
4. **Reutilización con cambios mínimos**: servicios y stores se portan de `frontend/src/` tal cual salvo adaptación imprescindible; documentar en la tabla de reutilización de la iteración qué va sin cambios, adaptado (por qué) o es nuevo.
5. **Configuración por entorno**: la URL del backend vive en `VITE_API_BASE_URL` (`.env` local, `.env.example` versionado con explicación navegador vs emulador Android). No hardcodear URLs ni subir `.env` a git.
6. Al terminar cada iteración, rellenar `TEST_PLAN` (columna de resultados) y `AI_LOG` según lo ejecutado.
