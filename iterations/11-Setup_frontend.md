# Iteración 11-setup_frontend

## SPEC

### Objetivo

Tener un proyecto Vue funcional, con estructura, capa de acceso al backend listas, 
conexion al backend de la práctica 1.

### Requisitos

- Proyecto Vue 3 
- Pinia instalada y registrada en main.js
- Estructura de carpetas obligatoria dentro de src/:
  - views/: pantallas
  - components/: componentes de presentación
  - stores/: estado compartido con Pinia
  - services/: acceso al backend.
- Usuarios y datos de prueba (estan en README):
  - Usuario A: con reservas a profesores.
  - Usuario B: sin datos, para probar el listado vacío.
  - Mínimo 12 profesores en la BD para comprobar la paginación con con un límite de 5.
- README inicial: instalación, arranque del backend y del frontend, usuarios
  de prueba.


### Fuera de alcance

- Login, listado y cualquier otra pantalla o vista (posterior).
- Formularios, validaciones y estilos.
- Cambios en el backend.

## PLAN

### 1. Archivos que se van a crear o modificar

- **Frontend (inicialización y estructura en subdirectorio `frontend/` o raíz según convención, preferentemente en `frontend/` para separar del backend existente):**
  - `frontend/package.json`: Configuración de dependencias (Vue 3, Pinia, Vite).
  - `frontend/vite.config.js`: Configuración de Vite con alias `@` apuntando a `src/`.
  - `frontend/index.html`: Punto de entrada HTML.
  - `frontend/.env.example` y `frontend/.env`: Variables de entorno (`VITE_API_BASE_URL`).
  - `frontend/.gitignore`: Ignorar `node_modules`, `.env`, `dist`.
  - `frontend/src/main.js`: Inicialización de la app Vue registrando Pinia.
  - `frontend/src/App.vue`: Componente raíz básico contenedor.
  - `frontend/src/services/http.js`: Cliente HTTP base (Axios o fetch envoltorio) que inyecta cabecera `Authorization: Bearer <token>` desde el store/storage y normaliza errores a `{ status, message }`.
  - `frontend/src/services/authService.js`: Funciones `login(email, password)` y `logout()`.
  - `frontend/src/services/teacherService.js`: Métodos `list`, `search`, `get`, `create`, `update`, `remove` conectados a la API REST (tratando 404 en search como `{ profesores: [], total: 0 }`).
  - `frontend/src/stores/session.js`: Store de Pinia con `user`, `token` y getter `isAuthenticated`.
  - `frontend/src/stores/teachers.js`: Store de Pinia con `items`, `total`, `page`, `loading`, `error`.
  - `frontend/src/views/`: Directorio base para vistas.
  - `frontend/src/components/`: Directorio base para componentes de presentación.
- **Backend / Datos / Documentación:**
  - `data/` o seeders: Garantizar datos de prueba con mínimo 12 profesores y usuarios A y B.
  - `README.md`: Instrucciones de instalación, variables de entorno, arranque backend/frontend y credenciales de prueba.

### 2. Pasos de implementación

1. **Estructura del Proyecto Frontend:**
   - Crear el proyecto Vue 3 con Vite e instalar dependencias principales (`vue`, `pinia`, `axios`).
   - Crear la jerarquía de carpetas obligatoria: `src/views/`, `src/components/`, `src/stores/`, `src/services/`.
   - Configurar variables de entorno (`.env` con `VITE_API_BASE_URL` y `.env.example`).
2. **Capa de Servicios y Cliente HTTP (`src/services/`):**
   - Implementar `services/http.js`: interceptor de peticiones para añadir `Authorization: Bearer <token>` e interceptor de respuestas para unificar errores en `{ status, message }`.
   - Implementar `services/authService.js`: `login` y `logout`.
   - Implementar `services/teacherService.js`: `list({ page, limit })`, `search(...)` transformando 404 en `{ profesores: [], total: 0 }`, `get(id)`, `create(data)`, `update(id, data)` y `remove(id)`.
3. **Stores de Pinia (`src/stores/`):**
   - Configurar y registrar Pinia en `src/main.js`.
   - Crear `stores/session.js` con el estado inicial (`user`, `token`, getter `isAuthenticated`).
   - Crear `stores/teachers.js` con el estado inicial (`items`, `total`, `page`, `loading`, `error`).
4. **Datos de prueba y Documentación:**
   - Verificar y cargar al menos 12 profesores en la base de datos para pruebas de paginación con `limit = 5`.
   - Configurar Usuario A (con datos asociados) y Usuario B (sin datos asociados).
   - Documentar en el `README.md` los pasos de instalación, ejecución conjunta backend/frontend y usuarios de prueba.

### 3. Decisiones relevantes de diseño

- **Cliente HTTP con Axios:** Facilita la configuración de interceptores para inyección automática de tokens y normalización uniforme de errores `{ status, message }`.
- **Estructura desacoplada:** Separar el frontend en una carpeta propia `frontend/` manteniendo el backend de la práctica intacto sin colisión de dependencias ni `package.json`.
- **Manejo defensivo de 404 en búsqueda:** Diferenciar un error real de red/servidor frente a una búsqueda sin coincidencias mapeando 404 a `{ profesores: [], total: 0 }`.
- **Stores desacoplados:** Los stores mantienen únicamente la estructura de estado y getters en esta iteración sin lógica de negocio prematura.

### 4. Riesgos o dudas

- **CORS en el Backend:** Verificar si el backend Express tiene habilitado el middleware `cors` para admitir llamadas desde el puerto de desarrollo del frontend (Vite por defecto `5173`).
- **Formato exacto de respuesta de login:** Confirmar si el endpoint `/api/auth/login` devuelve `{ token, user }` o requiere adaptación en `authService.js`.



## TEST_PLAN

### Pruebas manuales (API / HTTP / Servicios)

> **Pasos para repetir la prueba manual:** con backend (`npm run dev`) y frontend (`cd frontend`, `npm run dev`, http://localhost:5173) en marcha, recorre listado, búsqueda y detalle; en la consola de red comprueba las llamadas a `/api/profesores` y `/api/auth/login`.

| Caso | Resultado esperado | Resultado obtenido |
|---|---|---|
| Inicialización de la aplicación y registro de Pinia | La app monta correctamente sin errores en consola y las devtools reconocen Pinia | Correcto. Vite compila la app y Pinia queda registrada globalmente en `main.js` |
| Inyección de cabecera `Authorization` en `http.js` con sesión activa | Si existe token en el store/storage, la petición HTTP incluye `Authorization: Bearer <token>` | Correcto. El interceptor de request inyecta `Authorization: Bearer <token>` dinámicamente |
| Petición HTTP sin sesión en `http.js` | La petición no incluye cabecera `Authorization` y resuelve con normalidad | Correcto. No se inyecta cabecera `Authorization` cuando el token es nulo |
| Normalización de error HTTP (ej. 401, 500) en `http.js` | El cliente rechaza la promesa devolviendo exactamente un objeto uniforme `{ status, message }` | Correcto. Se rechaza con `{ status, message }` extrayendo el mensaje devuelto por la API |
| Normalización de error de red o timeout en `http.js` | Devuelve `{ status: 0 / null, message: "..." }` uniforme sin error crudo de Axios/navegador | Correcto. Se normaliza a `{ status: 0, message: "No se pudo conectar con el servidor..." }` |
| `authService.login(email, password)` con credenciales válidas | Devuelve `{ token, user }` estructurado | Correcto. Retorna `{ token, user }` y actualiza reactivamente el store de sesión |
| `authService.logout()` | Limpia el estado de sesión y token | Correcto. Invoca `clearSession()` dejando `user` y `token` en `null` |
| `teacherService.list({ page: 1, limit: 5 })` | Devuelve `{ total, page: 1, limit: 5, totalPages, profesores }` con los primeros 5 profesores | Correcto. Petición `GET /profesores` con parámetros `page` y `limit` mapeada adecuadamente |
| `teacherService.search(...)` con coincidencias | Devuelve `{ total, page, limit, totalPages, profesores }` con los profesores encontrados | Correcto. Retorna la estructura de resultados filtrados paginada |
| `teacherService.search(...)` sin coincidencias (Backend devuelve 404) | Se transforma automáticamente y devuelve `{ profesores: [], total: 0 }` sin lanzar excepción no controlada | Correcto. Captura el 404 y lo convierte en `{ profesores: [], total: 0 }` |
| `teacherService.get(id)` para profesor existente e inexistente | Devuelve el profesor (200) o propaga error uniforme `{ status: 404, message }` | Correcto. Mapea `GET /profesores/:id` propagando el formato de respuesta/error uniforme |
| Estado inicial de `stores/session.js` | `user: null`, `token: null`, `isAuthenticated: false` | Correcto. Estado inicial limpio y `isAuthenticated` responde `false` |
| Estado inicial de `stores/teachers.js` | `items: []`, `total: 0`, `page: 1`, `loading: false`, `error: null` | Correcto. Estado inicial con valores por defecto acordados |
| Verificación de datos de prueba en backend | Al menos 12 profesores en BD para comprobar paginación (`limit=5`), Usuario A con datos y Usuario B sin datos | Correcto. Script `seed.js` genera 14 profesores, Usuario A con reservas y Usuario B sin datos |

### Tests automáticos (Vitest / Jest)

> **Ejecución:** `npm run test -- --run tests/iteracion11.test.js` (desde `frontend/`) · **Resultado verificado:** suite completa del frontend: 86/86 en verde.

- Suite de pruebas unitarias/integración de la capa cliente (`services/` y `stores/`):
  - **Cliente HTTP (`http.js`)**:
    - Verificar que añade `Authorization: Bearer <token>` cuando el token está disponible.
    - Verificar que no añade cabecera `Authorization` cuando no hay token.
    - Verificar que intercepta respuestas de error HTTP (4xx, 5xx) y las convierte en `{ status, message }`.
    - Verificar que intercepta errores de red y los normaliza en formato `{ status, message }`.
  - **Servicio de autenticación (`authService.js`)**:
    - Llamada exitosa a `login` retorna `{ token, user }`.
    - Llamada a `logout` ejecuta la limpieza esperada.
  - **Servicio de profesores (`teacherService.js`)**:
    - `list({ page, limit })` envía los query params correctos y devuelve la respuesta paginada.
    - `search(...)` procesa resultados encontrados.
    - `search(...)` captura el código `404` del backend y lo convierte en `{ profesores: [], total: 0 }`.
    - `get(id)`, `create(data)`, `update(id, data)` y `remove(id)` invocan los métodos y URLs correspondientes.
  - **Stores de Pinia**:
    - `session.js`: estado inicial (`user`, `token`) y getter `isAuthenticated` reactivo (falso si token es nulo, verdadero si existe).
    - `teachers.js`: estado inicial (`items`, `total`, `page`, `loading`, `error`).




## AI_LOG

### Herramienta usada
- Herramienta: Antigravity
- Modelo: Gemini 3.8 Flash
- Tipo: modelo en la nube

### Uso realizado

Se ha ejecutado el plan y testplan para crear las correspondientes pruebas, se han creado test unitarios aparte de implementar toda la estructura basica del frontend, capa de servicios, cliente http, stores con pinia y backend

### Prompt importante 1

ahora, realiza la implementacion necesaria para cubrir lo propuesto en esta iteracion, segun spec, plan y testplan. modifica resultado obtenido en test plan segun los resultados obtenidos

### Resultado

La implementación de la Iteración 11 ha sido completada conforme al SPEC, PLAN y TEST_PLAN:

Frontend inicializado (frontend/):

Proyecto configurado con Vue 3 y Vite (frontend/vite.config.js).
Pinia instalada y registrada en frontend/src/main.js.
Estructura obligatoria creada dentro de src/: views/, components/, stores/, services/.
Variables de entorno creadas: frontend/.env.example y frontend/.env.
...

### Decisión del estudiante

ninguna decision por ahora, he dejado que la ia proponga una estrucutra de frontend a medida

### Correcciones manuales

He propuesto que modificase los test en testplan para ser algo mas concretos y que los pase miesntras hace la implementacion para ser mas efectivo.

## COMMITS RELACIONADOS

commit 4038acd -->  Front: 11 setup acabado con spec,plan,testplan e implement, ademas pasa todas las pruebas


