# Iteración 05-borrar_profesor

## SPEC

### Objetivo

Implementar la funcionalidad de borrado de profesor

### Requisitos

- Permitir borrar los profesores (solo por un usuario válido)
- Borrado requiere autenticación JWT
- Manejo de respuestas y errores: 200/204 al borrar con éxito, 401 si no está autenticado, 404 si el profesor no existe

### Fuera de alcance

- Frontend
- Crear, editar, borrar y listar reseñas.
- Reservar horarios con un profesor.


## PLAN

### 1. Archivos que se van a crear o modificar

- `src/models/teacherModel.js`:
  - `delete(id)`: elimina el registro del profesor por su identificador `id` y opcionalmente sus disponibilidades asociadas. Devuelve un booleano o el número de registros eliminados.
- `src/controllers/teacherController.js`:
  - `deleteTeacher`: gestiona `DELETE /api/profesores/:id`, retornando `404 Not Found` si el profesor no existe o `200 OK` (o `204 No Content`) con confirmación de borrado exitoso.
- `src/routes/teacherRoutes.js`:
  - Registrar la ruta protegida:
    - `DELETE /api/profesores/:id` (con `authMiddleware`).

### 2. Pasos de implementación

1. **Capa de Modelo (`src/models/teacherModel.js`)**:
   - Implementar método `delete(id)` para eliminar el profesor identificado por su ID en la base de datos.

2. **Capa de Controlador (`src/controllers/teacherController.js`)**:
   - Implementar `deleteTeacher` comprobando si el profesor existe antes o durante el borrado para retornar `200 OK` (o `204 No Content`) o `404 Not Found`.

3. **Capa de Rutas (`src/routes/teacherRoutes.js`)**:
   - Añadir la ruta `DELETE /:id` protegida con el middleware `authMiddleware`.

### 3. Decisiones relevantes de diseño

- **Autenticación requerida**: Al igual que en la creación y edición, el borrado de profesores requiere token JWT válido (`401 Unauthorized` si no se aporta o no es válido).
- **Control de existencia**: Si el identificador no corresponde a ningún profesor registrado, se responde con `404 Not Found`.
- **Códigos HTTP estándar**: `200 OK` (o `204 No Content`) para borrado exitoso, `401 Unauthorized` por falta de token y `404 Not Found` si el profesor no existe.


## TEST_PLAN

### Pruebas manuales (API / HTTP)

> **Pasos para repetir la prueba manual:** borra con `DELETE /api/profesores/:id` usando token (200 y `GET` posterior da 404), sin token (401) y con id inexistente (404).

| Caso | Resultado esperado | Resultado obtenido |
|---|---|---|
| Borrado de profesor existente con token JWT (`DELETE /api/profesores/:id`) | Código 200 OK (o 204) confirmando la eliminación | Correcto. Código 200 OK y mensaje de confirmación |
| Borrado de profesor sin token JWT (`DELETE /api/profesores/:id`) | Código 401 Unauthorized con mensaje de error | Correcto. Código 401 Unauthorized por falta de token |
| Borrado de profesor con token inválido (`DELETE /api/profesores/:id`) | Código 401 Unauthorized | Correcto. Código 401 Unauthorized por token no válido |
| Borrado de profesor inexistente (`DELETE /api/profesores/id_inexistente`) | Código 404 Not Found con mensaje descriptivo | Correcto. Código 404 Not Found |
| Consulta de profesor tras ser borrado (`GET /api/profesores/:id`) | Código 404 Not Found confirmando que ya no existe | Correcto. Código 404 Not Found |

### Tests automáticos (Jest + Supertest)

> **Ejecución:** `npx jest tests/testPlanIteracion05.test.js tests/testPlanOwnership.test.js --runInBand` (desde la raíz) · **Resultado verificado:** suite completa del backend: 85/85 en verde.

- `tests/testPlanIteracion05.test.js`: Suite de pruebas automatizadas que verificará:
  - Eliminación exitosa de un profesor existente autenticado con token JWT (200 / 204).
  - Rechazo de la solicitud sin cabecera de autorización o token inválido (401).
  - Retorno de error 404 al intentar borrar un ID de profesor que no existe.
  - Verificación de que el profesor eliminado ya no es accesible vía `GET /api/profesores/:id` (404).
- `tests/testPlanOwnership.test.js`: el creador edita/borra su profesor (200) y un usuario ajeno recibe 403 sin modificar nada. Resultado: 6/6 en verde.




## AI_LOG

### Herramienta usada
- Herramienta: Antigravity
- Modelo: Gemini 3.8 Flash
- Tipo: modelo en la nube

### Uso realizado

Se ha implementado:
- TeacherModel.delete(id): elimina el profesor y sus disponibilidades asociadas.
- TeacherController.deleteTeacher: comprueba si existe (404 si no) y procede a su eliminación retornando 200 OK.
- teacherRoutes.js: registrada la ruta protegida DELETE /api/profesores/:id con authMiddleware.

### Prompt importante 1

vamos a la iteracion 05-borrar_profesor.md, conociendo la arquitectture y projectspec, mira el spec y crea el plan y testplan para esta funcionalidad. no hagas nada extra y consume los menores tokens posibles

### Resultado

La IA ha editado el archivo para añadir las secciones de plan y test plan al mismo tiempo, para tener la mayor cantidad de contexto y realizar ambas tareas más completas.

### Decisión del estudiante

He decidido que el borrado del profesor debe hacer borrado en cascada de sus horarios para no causar fallos futuros.

Se mantiene la restricción de que solo el propio profesor (o un admin) puede borrar su perfil, siguiendo así lo que ya hicimos en crear y modificar profesor.

### Correcciones manuales

La IA quería usar el nombre teachers en algunos módulos, se han cambiado para poner profesores.


## COMMITS RELACIONADOS

commit dafe836 --> añadida funcionalidad de borrar profesor con autenticaion jwt, mas su respectivo test completo

