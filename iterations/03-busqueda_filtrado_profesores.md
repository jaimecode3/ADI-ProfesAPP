# Iteración 03-busqueda_filtrado_profesores

## SPEC

### Objetivo

Permitir la búsqueda de profesores en el sistema ya sea por nombre o por filtrado segñun el nivel educativo al que imparten, las materias que imparten y según horario disponible.

### Requisitos

-Buscar profesores por nombre.
-Buscar aplicando filtros de nivel educativo, materias o áreas de enseñanza, horarios.disponibles (ej. disponibilidad en la próxima semana, próximo día).
-Permitir llegar al profesor desde la búsqueda para en iteraciones futuras incluir las reservas.
-Devolver los errores adecuados cuando no haya resultados.
-Los endpoints de lectura son públicos (no requieren autenticación).

### Fuera de alcance

-Crear, editar o borrar profesores (se hará en una iteración posterior).
-Frontend
-Crear, editar, borrar y listar reseñas.
-Reservar horarios con un profesor.

## PLAN

### 1. Archivos que se van a crear o modificar

- `src/models/teacherModel.js`: modificar/ampliar para soportar búsquedas y filtros combinados:
  - `search({ nombre, nivel_educativo, materia, fecha_inicio, fecha_fin, page, limit })`: consulta filtrada por nombre/apellido, nivel educativo (`nivel_educativo_imparte`), materia/área (`tematica_imparte`/`areas_ensenanza`) y disponibilidad horaria consultando la entidad `disponibilidad`.
- `src/controllers/teacherController.js`: ampliar el controlador para gestionar los filtros de búsqueda:
  - `searchTeachers`: procesa los parámetros de query (`nombre`, `nivel_educativo`, `materia`, `fecha_inicio`, `fecha_fin`, `page`, `limit`), valida formatos y devuelve la lista de resultados paginada. Retorna 404 cuando no se encuentren profesores que coincidan con los criterios aplicados.
- `src/routes/teacherRoutes.js`: añadir la ruta de búsqueda:
  - `GET /api/profesores/search` o integración mediante `GET /api/profesores` con parámetros query para búsqueda y filtrado.

### 2. Pasos de implementación

1. **Capa de Modelo (`src/models/teacherModel.js`)**:
   - Implementar función de filtrado dinámico sobre la colección `profesores`:
     - Filtro por `nombre`: búsqueda flexible (insensible a mayúsculas/minúsculas) sobre `nombre` y `apellido`.
     - Filtro por `nivel_educativo`: coincidencia exacta o parcial con `nivel_educativo_imparte`.
     - Filtro por `materia`: coincidencia con elementos de `tematica_imparte` / `areas_ensenanza`.
     - Filtro por disponibilidad: cruzar con la colección `disponibilidad` para comprobar disponibilidad activa (`disponible: true`) dentro de un rango temporal (ej. próxima semana/próximo día o fechas dadas).
   - Aplicar paginación sobre los resultados filtrados.

2. **Capa de Controlador (`src/controllers/teacherController.js`)**:
   - Extraer y sanitizar los parámetros de búsqueda de `req.query`.
   - Invocar la función de búsqueda del modelo.
   - Devolver código `404` con mensaje descriptivo cuando ningún profesor cumpla con los filtros especificados.
   - Si existen resultados, devolver código `200` con la lista paginada y metadatos (`total`, `page`, `limit`, `totalPages`, `profesores`).

3. **Capa de Rutas (`src/routes/teacherRoutes.js`)**:
   - Registrar la ruta o integrar el soporte de query params en los endpoints públicos de profesores.
   - Mantener el acceso público (sin middleware de autenticación).

### 3. Decisiones relevantes de diseño

- **Manejo de "sin resultados"**:
  - En cumplimiento con el requisito del SPEC ("Devolver los errores adecuados cuando no haya resultados"), se responderá con código `404` cuando una búsqueda con filtros no arroje coincidencias.
- **Acceso público**:
  - Todas las operaciones de búsqueda y filtrado son públicas y no requieren autenticación previa.
- **Filtro temporal de disponibilidad**:
  - Se permite filtrar por rango de fechas/horas consultando la colección `disponibilidad` para garantizar que solo se listen profesores con franjas horarias libres.


## TEST_PLAN

### Pruebas manuales (API / HTTP)

| Caso | Resultado esperado | Resultado obtenido |
|---|---|---|
| Búsqueda por nombre de profesor (`GET /api/profesores/search?nombre=Juan`) | Código 200 con la lista de profesores cuyo nombre o apellido coincida | Correcto. Código 200 con lista de profesores coincidentes |
| Búsqueda por nivel educativo (`GET /api/profesores/search?nivel_educativo=Bachillerato`) | Código 200 con los profesores que imparten dicho nivel educativo | Correcto. Código 200 con profesores filtrados por nivel educativo |
| Búsqueda por materia/área (`GET /api/profesores/search?materia=Matematicas`) | Código 200 con los profesores que impartan la materia indicada | Correcto. Código 200 con profesores que imparten la temática |
| Búsqueda por disponibilidad temporal (`GET /api/profesores/search?fecha_inicio=...&fecha_fin=...`) | Código 200 con los profesores que disponen de franjas libres (`disponible: true`) en ese rango | Correcto. Código 200 con profesores con disponibilidad activa |
| Búsqueda combinada con varios filtros (nombre, materia y nivel) | Código 200 con profesores que cumplan la totalidad de los filtros aplicados | Correcto. Código 200 con coincidencia acumulativa |
| Búsqueda sin coincidencias / resultados vacíos | Código 404 Not Found con mensaje descriptivo indicando que no se han encontrado profesores | Correcto. Código 404 con `{ error: "No se encontraron profesores con los criterios especificados" }` |
| Acceso público al endpoint de búsqueda sin autenticación | Código 200 o 404 (según coincidencia) sin requerir cabecera `Authorization` | Correcto. Respuestas sin requerir token JWT |

### Tests automáticos (Jest + Supertest)

- `tests/testPlanIntegracion03.test.js`: Suite de pruebas automatizadas que verificará:
  -Coincidencia correcta de búsquedas por nombre/apellido (insensible a mayúsculas/minúsculas).
  -Filtrado preciso por materia y nivel educativo.
  -Filtrado por disponibilidad comprobando las franjas de la colección `disponibilidad`.
  -Devolución de código `404` cuando ningún profesor coincida con los criterios de búsqueda.
  -Respuestas exitosas sin necesidad de token JWT (acceso público).




## AI_LOG

### Herramienta usada
- Herramienta: Antigravity
- Modelo: Gemini 3.8 Flash
- Tipo: modelo en la nube

### Uso realizado
Se usó IA para:
- Definir el PLAN y TEST_PLAN de la iteración 03.
- Generar el código para las funcionalidades de búsqueda y filtrado, modificando el modelTeacher, su controller y las rutas.
- Generar el archivo de pruebas de integración automatizadas (`tests/testPlanIntegracion03.test.js`).

### Prompt importante 1
vamos a la iteracion 03-busqueda_filtrado_profesores.md del proyecto, lee PROJECT_SPEC.md y ARCHITECTURE.md y sigue la estructura de tras iteraciones para hacer el plan adaptado a la iteracion. gasta los menos tokens posibles y no realizes nada extra

### Resultado

He generado el PLAN en 03-busqueda_filtrado_profesores.md siguiendo la estructura de las iteraciones previas, alineado estrictamente con PROJECT_SPEC.md y ARCHITECTURE.md.

Resumen del plan estructurado:
Archivos a crear/modificar: Ampliación de src/models/teacherModel.js, src/controllers/teacherController.js y src/routes/teacherRoutes.js.
Pasos de implementación: Lógica de filtrado multi-criterio (nombre, nivel educativo, materias y disponibilidad horaria), sanitización en controlador, manejo de código 404 para búsquedas sin resultados y registro de rutas públicas.
Decisiones de diseño: Retorno de 404 ante filtros sin coincidencia según el SPEC, soporte de rango temporal sobre disponibilidad y acceso público sin autenticación.

### Decisión del estudiante
Generaremos nosotros mismos el test personalizado para cumplir con todos los requisitos diichos en test_plan.


### Correcciones manuales
Hemos modificado el spec para dejar en esta iteracion unicamente lo relacionado con busqueda y filtrado, acotando un poco mas la iteración.
No se ha tocado el plan o el código generado porque cumple con los fines de la iteración.

## COMMITS RELACIONADOS
commit 14c58cf -->  arreglado ligeramente iteracion 02, creada la 03 implementano busqueda y filtrado de profes, con su test completo y sin fallos.

