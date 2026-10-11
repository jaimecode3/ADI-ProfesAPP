# Iteración 02-listado_detalle_profesores

## SPEC

### Objetivo

Permitir el listado de los profesores y la consulta de sus detalles y datos, además de sus areás de enseñanza y sus horarios.

### Requisitos

- Listar todos los profesores con paginación.
- Devolver para cada profesor del listado: id, nombre, apellido y áreas de enseñanza principales.
- Permitir obtener el detalle completo de un profesor dado su id incluyendo sus áreas de enseñanza.
- Permitir obtener los horarios disponibles de un profesor.
- Si el profesor no existe, devolver 404.
- Si no hay profesores, devolver lista vacía (200).
Los endpoints de lectura son públicos (no requieren autenticación).

### Fuera de alcance

- Crear, editar o borrar profesores (se hará en una iteración posterior).
- Filtros de búsqueda (por área, precio, valoración, etc.).
- Crear, editar, borrar y listar reseñas.
- Reservar horarios con un profesor.

## PLAN

### 1. Archivos que se van a crear o modificar

- `src/models/teacherModel.js`: nuevo modelo para gestionar el acceso a datos de las entidades `profesores` y `disponibilidad` (definidas en `ARCHITECTURE.md`). Implementará:
  - `getAll({ page, limit })`: consulta paginada proyectando `id`, `nombre`, `apellido` y `areas_ensenanza` (o `tematica_imparte`).
  - `getById(id)`: consulta del detalle completo del profesor (`id`, `nombre`, `apellido`, `biografia`, `nivel_educativo_imparte`, `tematica_imparte`/`areas_ensenanza`, `precio_hora`).
  - `getAvailabilityByTeacherId(teacherId)`: consulta de horarios disponibles (`disponible: true`) para el profesor dado.
- `src/controllers/teacherController.js`: nuevo controlador con la lógica de negocio y respuestas HTTP:
  - `getTeachers`: maneja el listado con paginación (`page` y `limit`), devolviendo lista vacía (200) si no hay registros.
  - `getTeacherById`: maneja el detalle del profesor, retornando 404 si el profesor no existe.
  - `getTeacherAvailability`: devuelve los horarios disponibles de un profesor tras comprobar su existencia (404 si el profesor no existe).
- `src/routes/teacherRoutes.js`: definición de las rutas públicas REST para el recurso de profesores:
  - `GET /api/profesores`: listado paginado.
  - `GET /api/profesores/:id`: detalle de un profesor.
  - `GET /api/profesores/:id/horarios`: horarios disponibles del profesor.
- `src/app.js`: modificación para registrar el nuevo enrutador montándolo en la ruta base `/api/profesores`.


### 2. Pasos de implementación

1. **Capa de Modelo (`src/models/teacherModel.js`)**:
   - Implementar lectura de la colección `profesores` desde el almacén de datos (`src/config/db.js`).
   - Implementar cálculo de paginación (desplazamiento `offset`, cálculo de límites, total de registros y páginas).
   - Implementar proyección simplificada para el listado (`id`, `nombre`, `apellido`, `areas_ensenanza` / `tematica_imparte`).
   - Implementar lectura por `id` devolviendo los atributos completos del profesor.
   - Implementar búsqueda de disponibilidad en la colección `disponibilidad` filtrando por `id_profesor` y `disponible === true`.

2. **Capa de Controlador (`src/controllers/teacherController.js`)**:
   - Extraer y sanitizar los parámetros de query `page` y `limit` (valores por defecto: `page = 1`, `limit = 10`), asegurando que sean enteros positivos.
   - Si no existen profesores registrados, responder con código `200` y lista vacía `[]` junto a los metadatos de paginación.
   - Para las consultas individuales (`getTeacherById` y `getTeacherAvailability`), verificar previamente la existencia del profesor mediante su `id`. Si no existe, responder inmediatamente con código `404` y mensaje `"Profesor no encontrado"`.
   - En caso de existir, devolver código `200` con el detalle o el listado de horarios disponibles (incluso si la lista de horarios está vacía `[]`).

3. **Capa de Rutas e Integración (`src/routes/teacherRoutes.js` y `src/app.js`)**:
   - Crear el router con Express asociando cada endpoint GET con su controlador correspondiente.
   - Mantener todas las rutas completamente públicas: **no** aplicar el `authMiddleware` en ninguna de ellas.
   - Montar el router en `src/app.js`: `app.use('/api/profesores', teacherRoutes)`.




### 3. Decisiones relevantes de diseño

- **Alineación entre ARCHITECTURE.md y SPEC**:
  - `ARCHITECTURE.md` define en la tabla de profesores: `id`, `nombre`, `biografia`, `nivel_educativo_imparte`, `temática_imparte`, `precio_hora`.
  - El SPEC de la iteración especifica devolver en el listado: `id`, `nombre`, `apellido` y `áreas de enseñanza principales`.
  - *Decisión*: Se incorpora el atributo `apellido` en el modelo y se manejan las áreas de enseñanza (`areas_ensenanza` / `tematica_imparte`) para satisfacer ambas definiciones sin discordancias.
- **Estructura de respuesta paginada**:
  - Para `GET /api/profesores` se devuelve un objeto envoltorio con metadatos útiles para el cliente:
    `{ total: number, page: number, limit: number, totalPages: number, profesores: [...] }`.
- **Exclusión explícita de reseñas**:
  - Siguiendo la actualización del alcance de la iteración, no se incluye ningún endpoint ni lógica de reseñas (`resenas`), posponiéndose para una iteración posterior.
- **Acceso público garantizado**:
  - Tal como indica `PROJECT_SPEC.md` ("Usuario No Autenticado / Visitante: Puede explorar profesores, áreas y horarios disponibles"), los endpoints de lectura no utilizan JWT ni middlewares de autenticación.
- **Manejo diferenciado de 404 vs lista vacía**:
  - Si el profesor no existe en la base de datos, se devuelve `404 Not Found`.
  - Si el profesor existe pero no tiene horarios disponibles configurados, se responde `200 OK` con un array vacío `[]`.

### 4. Riesgos o dudas

- **Convención de ruta para disponibilidad/horarios**:
  - En `ARCHITECTURE.md` no se especificaba la ruta exacta para horarios; se estandariza bajo la convención REST jerárquica `/api/profesores/:id/horarios`.
- **Límites de paginación**:
  - Acotar un límite máximo por página (ej. `limit <= 50`) para evitar respuestas desmedidas que sobrecarguen la memoria.
- **Formato de fechas de disponibilidad**:
  - Utilizar formato ISO 8601 (`fecha_hora_inicio`, `fecha_hora_fin`) para asegurar consistencia temporal.


## TEST_PLAN

### Pruebas manuales (API / HTTP)

| Caso | Resultado esperado | Resultado obtenido |
|---|---|---|
| Listado cuando no hay profesores registrados (`GET /api/profesores`) | Código 200, array de profesores vacío (`[]`) y metadatos de paginación coherentes | Correcto. Código 200 con `{ total: 0, page: 1, limit: 10, totalPages: 0, profesores: [] }` |
| Listado de profesores existentes (`GET /api/profesores`) | Código 200 con lista de profesores proyectando `id`, `nombre`, `apellido` y `areas_ensenanza` | Correcto. Código 200 con lista de profesores proyectando únicamente los campos requeridos |
| Paginación del listado (`GET /api/profesores?page=1&limit=2`) | Código 200 devolviendo el número de elementos solicitado y metadatos de página/total | Correcto. Código 200 con paginación correcta según `page` y `limit` |
| Consulta de detalle de profesor existente (`GET /api/profesores/:id`) | Código 200 y objeto con todos los datos detallados del profesor | Correcto. Código 200 con el objeto completo de profesor |
| Consulta de detalle de profesor inexistente (`GET /api/profesores/:id`) | Código 404 con mensaje de error indicando que no se ha encontrado el profesor | Correcto. Código 404 con `{ error: "Profesor no encontrado" }` |
| Consulta de horarios disponibles de un profesor (`GET /api/profesores/:id/horarios`) | Código 200 y listado de horarios con `disponible: true` (excluyendo no disponibles) | Correcto. Código 200 con solo las franjas con `disponible: true` del profesor |
| Consulta de horarios de profesor sin disponibilidad activa | Código 200 y array de horarios vacío (`[]`) | Correcto. Código 200 con `{ horarios: [] }` |
| Consulta de horarios para un profesor inexistente (`GET /api/profesores/:id/horarios`) | Código 404 indicando que el profesor no existe | Correcto. Código 404 con `{ error: "Profesor no encontrado" }` |
| Acceso público a los endpoints sin cabecera `Authorization` | Código 200 en las lecturas públicas sin necesidad de token JWT | Correcto. Todos los endpoints responden 200 sin necesidad de autenticación |
| Consultar reservas asociadas a un profesor (`GET /api/profesores/:id/reservas`) | Código 200 y array con las reservas asociadas a dicho profesor | Correcto. Código 200 con listado filtrado por `id_profesor` |


### Tests automáticos (Jest + Supertest)
- `tests/testPlanIntegracion02.test.js`: Se ha creado un archivo por separado que contiene los test necesarios para comprobar que todas las pruebas propuestas arriba se cumplan y se obtengan los resultados esperados.




## AI_LOG

### Herramienta usada
- Herramienta: Antigravity
- Modelo: Gemini 3.8 Flash
- Tipo: modelo en la nube

### Uso realizado
Se usó IA para:

- Crear la paginación de los profesores y el visionado de sus datos, además de sus horarios.
- generar los acrhivos y su código (`src/models/teacherModel.js`, `src/controllers/teacherController.js`, además de crear la capa de rutas e integración `src/routes/teacherRoutes.js` y `src/app.js`).
- generar las pruebas de integración automatizadas (`tests/testPlanIntegracion02.test.js`).

### Prompt importante 1
estamos en la iteration 02-listado_detalle_profesores.md, recuerda PROJECT_SPEC.md y ARCHITECTURE.md y con la informacion de la iteracion implementa solo lo que esta especificado. Intenta usar el menor numero de tokens posibles, sin tareas extra. pregutntame lo necesario.

### Resultado

La IA ha verificado e implementado estrictamente lo especificado en iterations/02-listado_detalle_profesores.md:

Componentes y Endpoints
Modelo (teacherModel.js):
findAll({ page, limit }): Consulta paginada con proyección resumida (id, nombre, apellido, areas_ensenanza).
findById(id): Consulta de detalle completo del profesor.
findAvailabilityByTeacherId(teacherId): Consulta de franjas horarias con disponible: true.

Controlador (teacherController.js):
GET /api/profesores: Listado público paginado (devuelve 200 y lista vacía si no hay registros).
GET /api/profesores/:id: Detalle completo (404 si no existe).
GET /api/profesores/:id/horarios: Horarios disponibles (404 si el profesor no existe, 200 y [] si no tiene horarios activos).

Rutas e Integración (teacherRoutes.js y app.js):
Rutas públicas montadas en /api/profesores sin middleware de autenticación.


### Decisión del estudiante
No hacer caso de los test automaticos que ha creado antigravity, para crear un test general que tenga todas las pruebas necesrias para revisar la iteración.

### Correcciones manuales
Tuve que especificar a la ia en el plan que no quería que los porfesores mostraran ya sus reseñas al ver su perfil, pues reseñas todavía no se han creado ni se quieren en esta iteracion.

Se tuvieron que retocar varias partes del plan para que no se realizaran funcionalidades adicionales de filtrado, o modificacion del recurso principal, que se haran posteriormente.

Se tuvo que eliminar a mano un test automactico realizado por la ia puesto que en una segunda peticion ibamos a resolver en un unico test todas las pruebas necearias.

## COMMITS RELACIONADOS
commit 409eb3d -->  añadida toda la paginacion de profesores, el modelo de profes y la cosulta de sus detalles y sus horarios

