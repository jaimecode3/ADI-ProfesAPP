# Iteración 04-crear_editar_profesores

## SPEC

### Objetivo

Crear los profesores en el sistema, aportando sus datos com nombre, información, áreas impartidas, horario disponible. También se debe poder editar sus datos una vez creados.

### Requisitos

- Crear los usuarios
- Poder modificarlos una vez creados
- Creacion y modificaicion sí requieren autenticacion JWT
- Validaciones de campos no vacios, area de enseñanza obligatoria y horarios validos
- devolver errores al modificar un profe no valido o si datos invalidos.

### Fuera de alcance

- Frontend
- Crear, editar, borrar y listar reseñas.
- Reservar horarios con un profesor.


## PLAN

### 1. Archivos que se van a crear o modificar

- `src/middlewares/validationMiddleware.js`:
  - `validateTeacherCreate`: valida campos obligatorios no vacíos (`nombre`, `temática_imparte`/áreas de enseñanza obligatorias, `nivel_educativo_imparte`, `precio_hora` numérico positivo) y coherencia de horarios si se aportan (`fecha_hora_inicio < fecha_hora_fin`).
  - `validateTeacherUpdate`: valida que los campos a actualizar mantengan tipos válidos, no estén vacíos y cumplan con horarios coherentes si se modifican.
- `src/models/teacherModel.js`:
  - `create(data)`: inserta un nuevo registro de profesor en la colección `profesores` (y sus franjas en la colección `disponibilidad` si se proporcionan).
  - `update(id, data)`: actualiza los datos del profesor identificado por su `id` y devuelve el registro actualizado (o `null` si no existe).
- `src/controllers/teacherController.js`:
  - `createTeacher`: gestiona `POST /api/profesores`, retornando `201 Created` con el profesor creado.
  - `updateTeacher`: gestiona `PUT /api/profesores/:id`, retornando `404 Not Found` si el profesor no existe o `200 OK` con los datos actualizados.
- `src/routes/teacherRoutes.js`:
  - Registrar las rutas protegidas:
    - `POST /api/profesores` (con `authMiddleware` y `validateTeacherCreate`).
    - `PUT /api/profesores/:id` (con `authMiddleware` y `validateTeacherUpdate`).

### 2. Pasos de implementación

1. **Capa de Validación (`src/middlewares/validationMiddleware.js`)**:
   - Implementar middlewares de validación `validateTeacherCreate` y `validateTeacherUpdate` para asegurar integridad de campos obligatorios y formato de horarios válidos.

2. **Capa de Modelo (`src/models/teacherModel.js`)**:
   - Implementar métodos de inserción (`create`) y actualización (`update`) en la capa de datos.

3. **Capa de Controlador (`src/controllers/teacherController.js`)**:
   - Implementar `createTeacher` (respuesta `201`) y `updateTeacher` (respuesta `200` o `404` ante identificador inexistente).

4. **Capa de Rutas (`src/routes/teacherRoutes.js`)**:
   - Registrar las rutas `POST /` y `PUT /:id` encadenando el middleware de autenticación `authMiddleware` y los de validación.

### 3. Decisiones relevantes de diseño

- **Autenticación requerida**: A diferencia de los endpoints de lectura públicos, los endpoints de creación y edición requieren autenticación mediante token JWT (`401 Unauthorized`).
- **Validaciones robustas**: Se exige el área de enseñanza (`temática_imparte`), campos no vacíos y verificación de que `fecha_hora_inicio < fecha_hora_fin` para horarios.
- **Códigos HTTP estándar**: `201` para creación, `200` para modificación, `400` para datos inválidos, `401` para falta/invalidez de token y `404` para profesor no encontrado.


## TEST_PLAN

### Pruebas manuales (API / HTTP)

> **Pasos para repetir la prueba manual:** envía `POST /api/profesores` válido (201) y sin `nombre` o con precio negativo (400); edita con `PUT /api/profesores/:id` (200) y verifica el cambio con `GET` al detalle.

| Caso | Resultado esperado | Resultado obtenido |
|---|---|---|
| Creación de profesor con token JWT (`POST /api/profesores`) | Código 201 Created con los datos del nuevo profesor creado | Correcto. Código 201 Created con profesor retornado y asignado |
| Creación de profesor sin token JWT (`POST /api/profesores`) | Código 401 Unauthorized con mensaje de error | Correcto. Código 401 indicando falta de token Bearer |
| Creación con datos inválidos o campos vacíos (`POST /api/profesores`) | Código 400 Bad Request indicando error de validación | Correcto. Código 400 por nombre o área ausente |
| Creación con horarios incoherentes (`fecha_hora_inicio >= fecha_hora_fin`) | Código 400 Bad Request por horario no válido | Correcto. Código 400 con error de fechas/horarios no válidos |
| Modificación de profesor existente con token JWT (`PUT /api/profesores/:id`) | Código 200 OK con los datos modificados del profesor | Correcto. Código 200 OK con datos actualizados |
| Modificación de profesor sin token JWT (`PUT /api/profesores/:id`) | Código 401 Unauthorized | Correcto. Código 401 Unauthorized |
| Modificación de profesor inexistente (`PUT /api/profesores/id_inexistente`) | Código 404 Not Found con mensaje descriptivo | Correcto. Código 404 Not Found |
| Modificación con datos o campos vacíos inválidos (`PUT /api/profesores/:id`) | Código 400 Bad Request | Correcto. Código 400 Bad Request |

### Tests automáticos (Jest + Supertest)

> **Ejecución:** `npx jest tests/testPlanIteracion04.test.js --runInBand` (desde la raíz) · **Resultado verificado:** suite completa del backend: 85/85 en verde.

- `tests/testPlanIteracion04.test.js`: Suite de pruebas automatizadas que verificará:
  - Creación correcta de profesores autenticado con token JWT (201).
  - Rechazo de creación y modificación sin cabecera de autorización o token inválido (401).
  - Rechazo de creación con campos vacíos o sin áreas de enseñanza (400).
  - Rechazo de franjas horarias no válidas (400).
  - Modificación correcta de datos de un profesor existente (200).
  - Retorno de error 404 al intentar modificar un profesor no existente en la base de datos.


## AI_LOG

### Herramienta usada
- Herramienta: Antigravity
- Modelo: Gemini 3.8 Flash
- Tipo: modelo en la nube

### Uso realizado
- Implementación de middlewares de validación (`validateTeacherCreate` y `validateTeacherUpdate`).
- Ampliación del modelo `TeacherModel` con `update` e inserción de franjas horarias.
- Implementación de `createTeacher` y `updateTeacher` en `TeacherController`.
- Registro y protección de endpoints `POST /api/profesores` y `PUT /api/profesores/:id` con `authMiddleware`.
- Creación y validación de la suite de pruebas `tests/testPlanIteracion04.test.js`.

### Prompt importante 1

vamos a la iteracion 04-crear_editar_profesores.md, conociendo la ARCHITECTURE.md y el PROJECT_SPEC.md realiza para esta iteracion el plan y el testplan como en anteriores iteraciones. no gastes tokens innecesarios, ajustate solo a estas tareas

### Resultado

La IA ha creado la seccion plan y test_plan de este archivo, mencionando las creaciones o modificaciones de sus archivos, como modificar teacher controller para añadir crear y modificar profesores, además de modificar las rutas. También ha generado las tareas a probar en testplan.

### Decisión del estudiante
Generaremos nosotros mismos el test personalizado para cumplir con todos los requisitos diichos en test_plan.

### Correcciones manuales
No ha habido correciones manuales del código.

## COMMITS RELACIONADOS
commit 0f3e5f1 --> añadida la funcionalidad de crear y editar a los profesores al sistema, controladno si esta autenticado, con su test completo sin fallos
