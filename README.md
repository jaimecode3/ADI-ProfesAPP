# Plataforma de Profesores Particulares — API REST + SPA

App para buscar profesores particulares, ver su disponibilidad, reservar clases y consultar el historial de reservas. Incluye autenticación de alumnos (registro/login con JWT).

- **Backend elegido:** Node.js + Express con persistencia en fichero JSON (`data/database.json`). Se eligió frente a una BD externa (SQLite/Mongo/Postgres) por simplicidad de despliegue en la práctica: cero servicios externos, `npm run seed` deja datos reproducibles y los tests usan almacenamiento en memoria (`NODE_ENV=test`).
- **Frontend:** Vue 3 + Vite + Pinia + vue-router + Axios + Element Plus, en `frontend/`.
- **Metodología:** SDD (Specification-Driven Development) de ADI. Especificación en `PROJECT_SPEC.md`, arquitectura en `ARCHITECTURE.md`, iteraciones en `iterations/` (backend: 01–07, frontend: 11–18).

## Estructura del proyecto

```text
├── README.md                  # Este archivo
├── ARCHITECTURE.md            # Decisiones de diseño
├── PROJECT_SPEC.md            # Especificación general
├── AI_SUMMARY.md              # Registro de uso de IA
├── iterations/                # Planes de cada iteración (01-07 backend, 11-18 frontend)
├── .env.example               # Ejemplo de configuración del backend (sin secretos)
├── data/
│   ├── seed.js                # Script de datos de ejemplo
│   └── database.json          # BD JSON (generada; ignorada por git)
├── src/                       # Backend (Express): routes/, controllers/, models/, middlewares/, config/db.js
├── tests/                     # Pruebas backend (Jest + Supertest)
└── frontend/                  # SPA Vue 3
    ├── .env.example           # Ejemplo de configuración del frontend
    ├── src/                   # views/, components/, stores/ (session, teachers, reservas), services/ (http, auth, teachers, reservas), router/
    └── tests/                 # Pruebas frontend (Vitest)
```

## Requisitos previos

- Node.js v18+ y npm (comprobar con `node -v` y `npm -v`).
- Dos terminales (una para backend, otra para frontend) o una sola ejecutándolos en secuencia.
- Puertos libres: `3000` (backend) y `5173` (frontend) por defecto.

## Configuración (variables de entorno)

No hay credenciales privadas en el repositorio. Los ficheros `.env` reales están ignorados por git (`.gitignore`); solo se versionan los `.example`.

### Backend (`/.env.example`)

| Variable     | Obligatoria | Valor por defecto       | Descripción                                              |
|--------------|-------------|-------------------------|----------------------------------------------------------|
| `PORT`       | No          | `3000`                  | Puerto de escucha de la API.                             |
| `JWT_SECRET` | Sí en prod  | —                       | Secreto para firmar los JWT. Generar uno largo/aleatorio. |
| `NODE_ENV`   | No          | `development`           | `test` activa almacenamiento en memoria (no toca el JSON). |
| `DB_FILE`    | No          | `./data/database.json`  | Ruta del fichero JSON de datos.                          |

```bash
# Desde la raíz del proyecto
copy .env.example .env        # Windows (cmd)
# cp .env.example .env        # Linux / macOS / Git Bash
```

Editar `.env` y poner un `JWT_SECRET` propio. El valor de `.env.example` es solo un marcador, no un secreto válido para producción.

### Frontend (`frontend/.env.example`)

| Variable             | Obligatoria | Valor por defecto          | Descripción                        |
|----------------------|-------------|----------------------------|------------------------------------|
| `VITE_API_BASE_URL`  | No          | `http://localhost:3000/api`| URL base de la API que consume Axios. |

```bash
cd frontend
copy .env.example .env       # Windows (cmd)
# cp .env.example .env       # Linux / macOS / Git Bash
```

Si el backend escucha en otro puerto/host, cambiar `VITE_API_BASE_URL` en consecuencia (p. ej. `http://localhost:4000/api`) y reiniciar Vite.

## Backend: instalar, preparar datos y arrancar

```bash
# 1. Desde la raíz del proyecto: instalar dependencias
npm install

# 2. Preparar datos de ejemplo (sobrescribe data/database.json)
npm run seed

# 3. Arrancar en desarrollo (recarga con nodemon, puerto según PORT)
npm run dev
# Producción / sin recarga:
# npm start
```

- API disponible en `http://localhost:3000` (o el `PORT` configurado).
- Comprobación rápida: `GET http://localhost:3000/api/health` → `{ "status": "ok", "service": "app-profes-api" }`.
- Rutas principales: `/api/auth`, `/api/usuarios`, `/api/profesores`, `/api/reservas`.
- Sin `npm run seed` la BD arranca vacía (listas vacías, login de prueba no funciona). Repetir `npm run seed` restaura el estado inicial en cualquier momento.

## Frontend: instalar y ejecutar

```bash
cd frontend

# Instalar dependencias
npm install

# Desarrollo (http://localhost:5173)
npm run dev

# Compilación de producción + previsualización
# npm run build
# npm run preview   # sirve dist/ en http://localhost:4173
```

El frontend espera el backend en `VITE_API_BASE_URL` (por defecto `http://localhost:3000/api`). Arrancar primero el backend para que login, listado y reservas funcionen.

Rutas SPA: `/` (listado), `/teachers/:id` (detalle), `/teachers/new` y `/teachers/:id/edit` (requieren login), `/reservas` (mis reservas, requiere login), `/login`, más página 404.

## Usuarios de prueba y datos de ejemplo

Se crean con `npm run seed` (contraseñas con hash bcrypt, texto plano solo para pruebas locales):

| Usuario | Email | Contraseña | Datos asociados |
|---------|-------|------------|-----------------|
| A (con datos) | `usuario.a@example.com` | `123456` | Creador de los 14 profesores, 1 reserva confirmada (`res-a-1` en `prof-1` / `disp-1-1`). Usar para ver listados con contenido e historial. |
| B (sin datos) | `usuario.b@example.com` | `123456` | Sin profesores ni reservas. Usar para comprobar estados vacíos y permisos (no puede editar/borrar profesores de A: el backend devuelve 403). |

Datos generados:

- 14 profesores (`prof-1` … `prof-14`, nombre `ProfesorN ApellidoN`) con materias variadas (Matemáticas, Física, Programación, Inglés, …), nivel y precio/hora. Suficientes para probar paginación del backend (`limit=5` → 3 páginas) y búsqueda por nombre/materia/nivel.
- 3–6 franjas de disponibilidad por profesor (diciembre de 2026, 1 h cada una, `disp-<prof>-<n>`).
- Registro libre también disponible desde la API (`POST /api/auth/register`) para crear más alumnos si se desea.

Flujo manual sugerido: entrar al frontend → explorar `/` sin login → login como usuario A → crear un profesor en `/teachers/new` → reservar una franja desde el detalle → verla en `/reservas` → cancelarla y comprobar que la franja vuelve a estar libre → login como usuario B para ver listados vacíos y el 403 al editar un profesor de A.

## Pruebas: cómo repetirlas

### Backend (Jest + Supertest, 11 ficheros en `tests/`)

```bash
# Desde la raíz
npm test
# Equivalente explícito:
# npx jest tests/ --runInBand --detectOpenHandles
```

Usa `NODE_ENV=test` internamente (almacenamiento en memoria, no modifica `data/database.json`). Cubre auth, usuarios, CRUD de profesores, reservas, propiedad/permisos (403) y un recorrido completo.

### Frontend (Vitest, 10 ficheros en `frontend/tests/`)

```bash
cd frontend
npm test
# Equivalente explícito:
# npx vitest run
```

Cubre setup/servicios/stores (iteración 11), login/logout con persistencia y `?redirect=` (12), listado/detalle con paginación de 6 por página (13), crear/editar con validación (14), eliminar/buscar (15), permisos `canModify` (16), router + componentes Element Plus (17) y reservas (18).

## Apartados adicionales implementados

Respecto al alcance mínimo (auth + perfil + listar/detalle de profesores + reservar + historial):

- **Frontend completo (iters. 11–18):** aunque el spec inicial lo marcaba "fuera de alcance", se implementó la SPA Vue 3 (el propio `PROJECT_SPEC.md` lo recoge como nota de alcance).
- **Recurso secundario Reservas en frontend (it. 18):** `reservaService` + store `reservas`, `ReservaForm` con selector de franjas, vista Mis reservas con estados, ID acortado, fecha compacta y modal de cancelación que libera la franja.
- **Router con guardias (it. 17):** rutas `/`, `/teachers/:id`, `/teachers/new`, `/teachers/:id/edit`, `/reservas`, `/login` y 404; `requiresAuth` con retorno al destino (`?redirect=`); filtros y página sincronizados en la URL.
- **Biblioteca de componentes (it. 17):** formularios, diálogos, avisos y paginación con Element Plus.
- **Permisos y comprobaciones (it. 16):** botones editar/borrar solo para el creador (`canModify`); avisos para invitados; mensajes persistentes hasta cambiar de página; backend con 403 ante recurso ajeno (verificado en `testPlanOwnership.test.js`).
- **Semilla de 14 profesores + 2 usuarios** para paginación, disponibilidad y casos vacío/no-vacío (usuario B).

## Limitaciones conocidas

- **Persistencia en JSON:** sin transacciones ni control de concurrencia; escrituras simultáneas pueden perderse. No apto para producción; migrar a SQLite/Postgres si se necesita integridad real.
- **Reseñas:** el backend guarda `resenas` en el JSON pero el frontend no tiene UI de reseñas (fuera de alcance del spec inicial).
- **Perfil de alumno:** ver/editar perfil solo existe en la API (`/api/usuarios`); no hay pantalla de perfil en la SPA.
- **Sin panel de profesor, pagos, chat ni notificaciones** (fuera de alcance declarado).
- **Disponibilidad de ejemplo caduca:** las franjas del seed son de diciembre de 2026; pasada esa fecha aparecerán como pasadas.
- **Seguridad básica:** JWT sin refresh ni revocación, guardado en `localStorage` (vulnerable a XSS); `CORS` abierto; `JWT_SECRET` de ejemplo no válido para producción.
- **Paginación solo de frontend en el listado visible:** la SPA pagina de 6 en 6 sobre lo recibido; no hay paginación por cursor del lado servidor para grandes volúmenes.
- **Tests de frontend en entorno `node`:** no usan DOM/navegador real; no hay tests E2E (Playwright/Cypress).

###########################################

- IMPORTANTE: Dado que el segundo recurso es el de las reservas, un profesor tiene franjas horarias a las que un alumno puede hacer una reserva.

En un principio el recurso recundario de las reservas no estaba hecho por lo que se hizo profesores sin tener en cuenta crearlos con franjas horarias. Esto último se cambió de último momento pudiendo quedar inconsistencias en esa parte.
