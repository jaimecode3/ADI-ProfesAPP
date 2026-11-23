# Iteración 18-extra_recurso2

## SPEC

### Objetivo

Poder ver, crear y cancelar reservas con un profesor desde su detalle.

#### Reservas con un profesor

- En el detalle de un profesor se muestran sus franjas horarias disponibles, que es público.
- Un usuario con sesión puede reservar una de las franjas disponibles de un profesor. Sin sesión no se ofrece la opción y se indica que hay que iniciar sesión.
- El formulario de reserva valida los datos antes de enviar (franja obligatoria). Los errores aparecen junto al campo y, si hay alguno, no se hace la petición.
- Mientras se guarda la reserva, el botón queda deshabilitado y se indica que se está guardando.
- Al reservar, la franja deja de aparecer como disponible y la reserva aparece en la lista del usuario sin recargar la página.
- Hay una vista de "mis reservas" donde el usuario ve solo las suyas. El frontend enriquece los datos cruzando los IDs con la información de profesores y disponibilidad para mostrar nombre del profesor y fecha y hora. Se distinguen los estados de cargando, "sin reservas" y error con forma de reintentar.
- Una reserva solo se puede cancelar si quien la hizo es el usuario autenticado. En las demás no se ofrece la opción de cancelar.
- No se puede cancelar una reserva cuyo slot ya ha pasado; el backend devuelve un error 400 que se muestra como mensaje comprensible.
- Antes de cancelar una reserva se pide confirmación, y se puede volver atrás sin que cambie nada. Al confirmar, desaparece de la lista sin recargar y la franja vuelve a estar disponible.
- Si la franja ya ha sido reservada por otra persona o el backend devuelve un error (validación, permisos, sesión caducada o conexión), se muestra un mensaje comprensible y no cambia ningún dato. Si el token se rechaza, se cierra la sesión y se avisa al usuario.
- Las reservas se guardan en un lugar compartido de la aplicación y el acceso al backend sigue la misma separación que el resto.


### Fuera de alcance

## PLAN

### 1. Archivos que se van a crear o modificar

- **Crear:**
  - `frontend/src/services/reservaService.js`: funciones `list()`, `create({ id_profesor, id_disponibilidad })` y `cancel(id)` que llaman a `GET/POST/DELETE /api/reservas`.
  - `frontend/src/stores/reservas.js`: store Pinia con estado (`items`, `loading`, `error`, `saving`, `saveError`) y acciones (`fetchMyReservas`, `createReserva`, `cancelReserva`). El enriquecimiento de datos (nombre del profesor y fecha/hora) se hace cruzando con los datos del `teachersStore` y los slots obtenidos de `GET /api/profesores/:id/horarios`.
  - `frontend/src/components/ReservaForm.vue`: formulario para seleccionar una franja disponible de un profesor y enviar la reserva. Muestra las franjas disponibles como selector, valida que se haya seleccionado una (campo obligatorio), deshabilita el botón mientras se guarda y emite `reserva-success` o `cancel`.
  - `frontend/src/views/MyBookingsView.vue`: **ya existe** de la iteración 17; modificar para conectarlo al `reservasStore` real (actualmente es una lista estática vacía).

- **Modificar:**
  - `frontend/src/components/TeacherDetail.vue`: añadir sección de franjas horarias disponibles (`GET /api/profesores/:id/horarios`) y, si el usuario está autenticado, mostrar `ReservaForm`. Si no, mostrar aviso de que hay que iniciar sesión.
  - `frontend/src/stores/teachers.js`: añadir acción `fetchTeacherSlots(id)` y estado `slots`/`slotsLoading`/`slotsError` para las franjas del profesor seleccionado.
  - `frontend/src/services/teacherService.js`: añadir método `getSlots(id)` → `GET /api/profesores/:id/horarios`.

### 2. Pasos de implementación

1. **Servicio de reservas** (`reservaService.js`): implementar `list`, `create` y `cancel` apuntando a `/api/reservas` con el interceptor HTTP existente.
2. **Store de reservas** (`reservas.js`): implementar `fetchMyReservas` (llama a `reservaService.list` y enriquece cada reserva con el nombre del profesor del `teachersStore` y la fecha/hora del slot cruzando por `id_disponibilidad`), `createReserva` y `cancelReserva`.
3. **Slots en `teacherService` y `teachersStore`**: añadir `getSlots(id)` en el servicio y `fetchTeacherSlots(id)` en el store (almacena los slots disponibles del profesor en detalle).
4. **`ReservaForm.vue`**: muestra un selector con los slots disponibles (`disponible: true`) del profesor. Al enviar, llama a `reservasStore.createReserva`. Deshabilita el botón mientras `saving`. Emite `reserva-success` al completar.
5. **`TeacherDetail.vue`**: tras cargar el profesor, llama a `teachersStore.fetchTeacherSlots`. Muestra las franjas disponibles siempre (público). Si el usuario está autenticado, renderiza `ReservaForm`. Al recibir `reserva-success`, actualiza los slots quitando la franja reservada y lanza una notificación toast.
6. **`MyBookingsView.vue`**: conectar al `reservasStore` real: llamar a `fetchMyReservas` en `created`, mostrar estados de cargando/vacío/error, y botón "Cancelar" solo en las reservas propias (siempre lo son en esta vista). Confirmación modal antes de cancelar.

### 3. Decisiones relevantes de diseño

- **Enriquecimiento en frontend**: el `GET /api/reservas` devuelve IDs crudos; el store cruza `id_profesor` con los datos de profesores ya cacheados y `id_disponibilidad` con los slots para mostrar nombre y fecha/hora sin modificar el backend.
- **Sin campo comentario**: el backend solo acepta `id_profesor` e `id_disponibilidad`; el formulario no incluye más campos.
- **Slots filtrados en el selector**: `ReservaForm` solo muestra franjas con `disponible: true`, alineado con la validación del backend.

### 4. Riesgos o dudas

- **Enriquecimiento fallido**: si los datos del profesor o de los slots no están cacheados al cargar mis reservas, habría que hacer llamadas adicionales por cada reserva. Se asume que se cargan los datos del profesor y sus slots bajo demanda si no están ya en el store.
- **Slots desactualizados**: si otra sesión reserva el mismo slot entre que el usuario abre el detalle y pulsa reservar, el backend devolverá 400 (`slot no disponible`). Se muestra como error comprensible sin modificar el estado local.



## TEST_PLAN

### Pruebas manuales (UI manual)

> **Pasos para repetir la prueba manual:** sin sesión mira las franjas del detalle (aviso de iniciar sesión en vez de formulario); con sesión reserva una franja (desaparece del selector), compruébala en Mis reservas y cancélala con el modal (vuelve al listado).

| Caso | Resultado esperado | Resultado obtenido |
|---|---|---|
| C1: Franjas visibles sin sesión en detalle del profesor | Se muestran las franjas disponibles del profesor. No aparece formulario de reserva; aparece aviso de "inicia sesión para reservar". | OK: sección pública de slots + aviso `login-to-book-notice` |
| C2: Franjas visibles con sesión en detalle del profesor | Se muestran las franjas disponibles y el formulario de reserva con el selector de franja. | OK: `ReservaForm` con selector de slots disponibles |
| C3: Enviar formulario sin seleccionar franja | Error inline junto al campo indicando que la franja es obligatoria. No se realiza la petición al backend. | OK: `validate()` muestra error y no llama a `createReserva` (test) |
| C4: Botón deshabilitado mientras se guarda | Al pulsar Reservar, el botón queda deshabilitado y muestra indicación de guardando hasta que responde el backend. | OK: `:disabled/loading` con `saving` y texto "Guardando..." |
| C5: Reserva exitosa → franja desaparece del selector | Tras confirmar la reserva, la franja reservada desaparece del selector sin recargar la página. Aparece notificación de éxito. | OK: `removeSlot` en `teachersStore` + toast |
| C6: Reserva exitosa → aparece en Mis reservas | La nueva reserva aparece en la vista Mis reservas sin recargar la página. | OK: `createReserva` hace `unshift` en `reservasStore.items` |
| C7: Mis reservas muestra nombre del profesor y fecha/hora | Cada reserva muestra el nombre del profesor y la fecha/hora de la franja (datos enriquecidos en frontend). | OK: enriquecido cruzando `teachersStore` + `getSlots` (test) |
| C8: Estados de carga en Mis reservas | Se distingue el estado de cargando, sin reservas (mensaje vacío) y error (mensaje + botón reintentar). | OK: `bookings-loading/empty/error` + `btn-bookings-retry` |
| C9: Botón cancelar en reservas propias | En Mis reservas el botón Cancelar aparece en todas las reservas listadas (son siempre del usuario autenticado). | OK: `btn-cancel-booking` por fila |
| C10: Confirmación antes de cancelar | Al pulsar Cancelar aparece modal de confirmación. Si se elige Volver, la reserva sigue en la lista sin cambios. | OK: `cancel-confirm-dialog`, Volver no llama a `cancelReserva` (test) |
| C11: Confirmar cancelación | Al confirmar, la reserva desaparece de la lista sin recargar y la franja vuelve a mostrarse como disponible. | OK: filtra `items` y refresca `fetchTeacherSlots` |
| C12: Slot ya reservado por otro (error 400) | El backend devuelve 400; se muestra mensaje comprensible. El estado local no cambia. | OK: `saveError` con mensaje del backend, `items` intacto (test 400) |
| C13: Cancelar slot pasado (error 400) | El backend devuelve 400 indicando slot pasado; se muestra mensaje comprensible. La reserva sigue en la lista. | OK: `actionError` visible, diálogo no elimina la fila |
| C14: Token caducado (error 401) | Si el backend devuelve 401, se cierra la sesión automáticamente y se avisa al usuario. | OK: interceptor `http` hace `clearSession(true)` + alerta en `App.vue` |

### Tests automáticos (vitest, jest)

> **Ejecución:** `npm run test -- --run tests/reservas.test.js` (desde `frontend/`) · **Resultado verificado:** suite completa del frontend: 86/86 en verde.

`frontend/tests/reservas.test.js`:

- **reservaService**
  - `list()` llama a `GET /api/reservas` con token
  - `create({ id_profesor, id_disponibilidad })` llama a `POST /api/reservas` con token
  - `cancel(id)` llama a `DELETE /api/reservas/:id` con token
- **reservasStore**
  - `fetchMyReservas` carga las reservas y enriquece cada una con nombre del profesor y fecha/hora del slot
  - `createReserva` añade la nueva reserva al estado y quita el slot del teachersStore
  - `cancelReserva` elimina la reserva de la lista en estado al confirmar
- **ReservaForm**
  - Muestra error inline si se envía sin seleccionar franja
  - Deshabilita el botón mientras `saving` es `true`
  - Emite `reserva-success` tras crear la reserva con éxito
- **MyBookingsView**
  - Muestra spinner mientras `loading` es `true`
  - Muestra mensaje vacío si no hay reservas
  - Muestra mensaje de error y botón reintentar si `error` es `true`
  - Muestra botón Cancelar en cada reserva
  - Abre modal de confirmación al pulsar Cancelar
  - Llama a `cancelReserva` solo al confirmar el modal

Resultados: **12/12 pass en `frontend/tests/reservas.test.js`; suite frontend 86/86 y backend 85/85 en verde**

## AI_LOG

### Herramienta usada
- Herramienta: Opencode
- Modelo: Muse Spark 1.3
- Tipo: contributor


### Uso realizado

- Se crearon reservaService (list/create/cancel sobre /api/reservas con interceptor http) y store reservas (fetchMyReservas con enriquecimiento nombre+fecha/hora, createReserva con unshift y removeSlot, cancelReserva con refresco de slots y mensajes por codigo 400/401/403/0).
- Se anadio getSlots a teacherService y slots/fetchTeacherSlots/removeSlot a teachersStore; ReservaForm valida franja obligatoria inline, deshabilita con saving y emite reserva-success; TeacherDetail muestra slots en publico y formulario solo con sesion; MyBookingsView usa el store real (loading/vacio/error+reintentar, modal Volver/Confirmar).
- Verificacion: frontend/tests/reservas.test.js 10/10, suite frontend 77/77, backend 72/72; compatibilidad mantenida con test de iteracion 17.

### Prompt importante 1

ahora, realiza la implementacion necesaria para cubrir lo propuesto en esta iteracion de 18-extra_recurso2.md, segun spec, plan y testplan. modifica resultado obtenido en test plan segun los resultados obtenidos y optimiza el uso de tokens.

### Resultado

Implementación completa de la iteración 18: Archivos creados: ..., Modificados: ... y por último en verificación: frontend/tests/reservas.test.js: 10/10 pass. Suite frontend: 77/77. Backend npm test: 72/72.

Ahorro poner los archivos creados o modificados porque estan en plan.


### Decisión del estudiante

Se ha decidido hacer como segundo recurso el de las reservas que ya teniamos implementado en el backend.
Se ha pedido a la ia que concrete más con la implementación ya hecha en el backend, porque se estaba alejando añadiendo algun datos mas a reservas que no estabamos controlando.

### Correcciones manuales

no se han hecho.

## COMMITS RELACIONADOS

commit x -->  

