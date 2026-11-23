# Iteración 07-borrar_reservas

## SPEC

### Objetivo

Borrar reservas desde un usuario a modo de cancelacion de estas.

### Requisitos

- Borrar reserva asociada a un usuario y un profesor.
- Comprobar que ese heuco ha quedad libre.
- Solo el usuario (o admin) podra borrar su reserva, es decir autenticacion JWT.
- No se puede cancelar reservas pasadas.
- Asegurar que obtenemos los mensajes de error adecuados

### Fuera de alcance

- Todo lo que no se relacione con reservas.
- Frontend.
- Toda la parte de reseñas.

## PLAN

### Archivos a modificar
- `src/models/reservaModel.js` — añadir `deleteById(id_reserva, id_usuario)`
- `src/controllers/reservaController.js` — añadir `deleteReserva`
- `src/routes/reservaRoutes.js` — añadir ruta `DELETE /api/reservas/:id`

### Archivos a crear
- `tests/testPlanIteracion07.test.js` — tests Jest + Supertest

### Pasos de implementación

1. **`reservaModel.js`** — añadir método `deleteById(id_reserva, id_usuario)`:
   - Busca la reserva en `data.reservas` por `id`; si no existe → error 404 `"Reserva no encontrada"`.
   - Verifica que `reserva.id_usuario === id_usuario`; si no coincide → error 403 `"No autorizado para cancelar esta reserva"`.
   - Busca el slot de disponibilidad asociado (`id_disponibilidad`) y comprueba su `fecha_hora_inicio`.
   - Si `fecha_hora_inicio` es anterior a la fecha/hora actual → error 400 `"No se puede cancelar una reserva pasada"`.
   - Elimina la reserva del array (`data.reservas`).
   - Restaura el slot a `disponible: true` en `data.disponibilidad`.
   - Guarda con `db.writeData(data)` y retorna la reserva eliminada.

2. **`reservaController.js`** — añadir `deleteReserva`:
   - Obtiene `id` de `req.params.id` y `id_usuario` de `req.user.id`.
   - Llama a `ReservaModel.deleteById(id, id_usuario)`.
   - Responde `200` con la reserva eliminada, o propaga el error con su `status`.

3. **`reservaRoutes.js`**:
   - `DELETE /api/reservas/:id` → `authMiddleware`, `deleteReserva`

## TEST_PLAN

### Pruebas manuales (API / HTTP)

> **Pasos para repetir la prueba manual:** cancela con `DELETE /api/reservas/:id` una reserva propia (200 y la franja vuelve a `GET /horarios`), una ajena (403), una de slot pasado (400) y sin token (401).

| Caso | Resultado esperado | Resultado obtenido |
|---|---|---|
| Borrar reserva propia con token JWT válido (`DELETE /api/reservas/:id`) | Código 200 OK con la reserva eliminada | ✅ 200 OK con la reserva eliminada en el cuerpo |
| Comprobar que el slot vuelve a `disponible: true` tras borrar la reserva | Slot figura como `disponible: true` al consultar disponibilidad | ✅ `disponible: true` verificado en la DB |
| Borrar reserva sin token JWT | Código 401 Unauthorized | ✅ 401 Unauthorized |
| Borrar reserva con token inválido | Código 401 Unauthorized | ✅ 401 Unauthorized |
| Borrar reserva de otro usuario (token de usuario distinto) | Código 403 Forbidden | ✅ 403 Forbidden |
| Borrar reserva con `id` inexistente | Código 404 Not Found | ✅ 404 Not Found |
| Borrar reserva cuya `fecha_hora_inicio` ya pasó | Código 400 Bad Request con mensaje descriptivo | ✅ 400 Bad Request |

### Tests automáticos (Jest + Supertest)

> **Ejecución:** `npx jest tests/testPlanIteracion07.test.js --runInBand` (desde la raíz) · **Resultado verificado:** suite completa del backend: 85/85 en verde.

- `tests/testPlanIteracion07.test.js`: Suite de pruebas automatizadas que verificará:
  - Caso 1: Cancelación exitosa de reserva propia con token válido (200); la reserva eliminada se devuelve en el cuerpo.
  - Caso 2: El slot vuelve a `disponible: true` tras la cancelación.
  - Caso 3: Rechazo sin token (401) en `DELETE`.
  - Caso 4: Rechazo con token inválido (401) en `DELETE`.
  - Caso 5: Rechazo 403 al intentar cancelar la reserva de otro usuario.
  - Caso 6: Rechazo 404 al usar un `id` de reserva inexistente.
  - Caso 7: Rechazo 400 al intentar cancelar una reserva cuya `fecha_hora_inicio` es en el pasado.




## AI_LOG

### Herramienta usada
- Herramienta: Antigravity
- Modelo: Claude Sonnet 4.6 (Thinking)
- Tipo: modelo en la nube

### Uso realizado

Se usó la IA para:
- Implementar la funcionalidad de cancelación/borrado de reservas en `src/models/reservaModel.js` (`deleteById`).
- Añadir el controlador `deleteReserva` en `src/controllers/reservaController.js` y la ruta protegida `DELETE /api/reservas/:id` en `src/routes/reservaRoutes.js`.
- Generar la suite de pruebas automatizadas `tests/testPlanIteracion07.test.js` ajustada a los casos del `TEST_PLAN`.

### Prompt importante 1

implementa las funcionalidades que hemos dicho en [07-borrar_reservas.md] teniedno e cuetna el spec y el plan. ten en cuenta el contexto de [ARCHITECTURE.md y PROJECT_SPEC.md] y no hagas tareas extra. gasta el menor numero de tokens posibles

### Resultado

La IA ha implementado correctamente la funcionalidad de borrado de reservas, modificando el controller y modelo de estas. también ha creado un test por su cuenta, que vamos a editarlo ahora.

### Decisión del estudiante

Decision de cambiar los test, como pone en correciones manuales.
También se ha decidido, una vez terminadas las resrvas en esta iteracion, crear la conexion de reservas y profesores, para cosnultar las resrevas de un profesor.

### Correcciones manuales

En la fase de implementacion, la IA ha decidido crear sus propios test con diversas pruebas pero dejando algunas cosas sin probar de test_plan. He decidio crear de nuevo el test siguiendo esta vez los puntos de test_plan.

## COMMITS RELACIONADOS

commit e14e96e --> añadida la funcionalidad de borrar una reserva, con su test asociado para comporbar todos los casos posibles

commit 309e049 --> añadida funcionalidad de ver reservas asociadas a profe y test para probarlo


