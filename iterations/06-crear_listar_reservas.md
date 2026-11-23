# Iteración 06-crear_listar_reservas

## SPEC

### Objetivo

Crear las reservas en el sistema, siendo un usuario el que puede reservar a un profesor para una hora concreta dle horario. También podrá el usuario ver sus reservas.

### Requisitos

- Crear reserva asociando un usuario y un profesor.
- Comprobar la disponibilidad de un profesor antes de hacer la reserva.
- Ver las reservas de un usuario.
- Comprobar que no se pueda reservar una hora no disponible.
- Asegurar que se obtienen los mensajes de error correspondiente.
- Listar reservas y crearlas requiere autenticación JWT.

### Fuera de alcance

- Todo lo que no se relacione con reservas.
- Frontend.
- Toda la parte de reseñas.

## PLAN

### Archivos a crear
- `src/models/reservaModel.js` — CRUD de reservas sobre `data.reservas[]` (JSON DB)
- `src/controllers/reservaController.js` — lógica `createReserva`, `getUserReservas`
- `src/routes/reservaRoutes.js` — define rutas y aplica `authMiddleware`
- `tests/testPlanIteracion06.test.js` — tests Jest + Supertest

### Archivos a modificar
- `src/app.js` — montar `reservaRoutes` en `/api/reservas`

### Pasos de implementación

1. **`reservaModel.js`**
   - `create({ id_usuario, id_profesor, id_disponibilidad })`:
     - Lee `data.disponibilidad`; si no existe el slot o `disponible !== true` → lanza error `"Slot no disponible"`.
     - Crea reserva con `id` UUID, `estado: "pendiente"`.
     - Marca el slot como `disponible: false`.
     - Guarda y devuelve la reserva.
   - `findByUserId(id_usuario)` → filtra `data.reservas` por `id_usuario`.

2. **`reservaController.js`**
   - `createReserva`: valida campos obligatorios (`id_profesor`, `id_disponibilidad`); obtiene `id_usuario` de `req.user.id`; llama a model; responde `201`.
   - `getUserReservas`: obtiene `id_usuario` de `req.user.id`; llama a model; responde `200`.

3. **`reservaRoutes.js`**
   - `POST /api/reservas` → `authMiddleware`, `createReserva`
   - `GET /api/reservas` → `authMiddleware`, `getUserReservas`

4. **`app.js`**: añadir `app.use('/api/reservas', reservaRoutes)`.

## TEST_PLAN

### Pruebas manuales (API / HTTP)

> **Pasos para repetir la prueba manual:** inicia sesión como `usuario.a@example.com` / `123456`; crea con `POST /api/reservas` sobre una franja libre (201), repite la misma franja (400) y lista con `GET /api/reservas` para ver solo las propias.

| Caso | Resultado esperado | Resultado obtenido |
|---|---|---|
| Crear reserva con token JWT y slot disponible (`POST /api/reservas`) | Código 201 Created con objeto reserva (`id`, `id_usuario`, `id_profesor`, `id_disponibilidad`, `estado: "pendiente"`) | Correcto. Código 201 Created con objeto reserva completo |
| Crear reserva sin token JWT (`POST /api/reservas`) | Código 401 Unauthorized con mensaje de error | Correcto. Código 401 Unauthorized por falta de token |
| Crear reserva con token inválido (`POST /api/reservas`) | Código 401 Unauthorized | Correcto. Código 401 Unauthorized por token no válido |
| Crear reserva con slot ya ocupado (`POST /api/reservas`) | Código 400 Bad Request con mensaje descriptivo | Correcto. Código 400 Bad Request con mensaje de error |
| Crear reserva con `id_disponibilidad` inexistente (`POST /api/reservas`) | Código 404 Not Found con mensaje descriptivo | Correcto. Código 404 Not Found con mensaje de error |
| Crear reserva sin campos obligatorios (`id_profesor` o `id_disponibilidad`) | Código 400 Bad Request | Correcto. Código 400 Bad Request |
| Listar reservas del usuario sin reservas previas (`GET /api/reservas`) | Código 200 OK con array vacío | Correcto. Código 200 OK con array vacío |
| Listar reservas tras crear una reserva (`GET /api/reservas`) | Código 200 OK con array que contiene la reserva creada | Correcto. Código 200 OK con la reserva creada en el array |

### Tests automáticos (Jest + Supertest)

> **Ejecución:** `npx jest tests/testPlanIteracion06.test.js --runInBand` (desde la raíz) · **Resultado verificado:** suite completa del backend: 85/85 en verde.

- `tests/testPlanIteracion06.test.js`: Suite de pruebas automatizadas que verificará:
  - Caso 1: Creación exitosa de una reserva con slot disponible y token JWT válido (201).
  - Caso 2: Rechazo sin cabecera de autorización (401) en `POST`.
  - Caso 3: Rechazo con token inválido (401) en `POST`.
  - Caso 4: Retorno de error 400 al intentar reservar un slot ya ocupado (`disponible: false`).
  - Caso 5: Retorno de error 404 al usar un `id_disponibilidad` inexistente.
  - Caso 6: Retorno de error 400 si falta `id_disponibilidad` en el cuerpo.
  - Caso 7: Listado vacío (200) cuando el usuario no tiene reservas.
  - Caso 8: Listado correcto (200) con la reserva creada presente.
  - Caso 9: Rechazo sin token (401) en `GET`.
  - Caso 10: Aislamiento — un segundo usuario obtiene array vacío (200).




## AI_LOG

### Herramienta usada
- Herramienta: Antigravity
- Modelo: Gemini 3.8 Flash
- Tipo: modelo en la nube

### Uso realizado

Se ha generado el plan y test plan de la iteración, implementado las funcionalidades de reservas (`reservaModel.js`, `reservaController.js`, `reservaRoutes.js`) y montado las rutas en `app.js`. También se ha creado el fichero de tests automáticos con 10 casos y se han ejecutado todos con resultado satisfactorio (10/10).

### Prompt importante 1

vamos con la iteracion [06-crear_listar_reservas.md] y crea un plan y plan test adecuados para cumplir las funcionalidades. gasta el menor nuemro de tokens posible y no realices ninguna tarea extra

### Resultado

La IA ha creado el plan, creando archivos como reservaModel, reservaController o las rutas. También ha hecho el test plan creando 8 casos de prueba para comprobar la corrección total de las nuevas funcionalidades.

### Decisión del estudiante

Avisar a la IA de no implementar todo al mismo tiempo, primero solo la parte de las funcionalidades de crear, luego las de listar y por ultimo decirle que haga el test ya teniendo la implementacion, para cumplir con lo de test_plan.

### Correcciones manuales

No se han realizado correcciones.

## COMMITS RELACIONADOS
commit 5bcb689 --> creada las funcionalidades de reservas, crear y listado, ademas de su test completo y funcional

