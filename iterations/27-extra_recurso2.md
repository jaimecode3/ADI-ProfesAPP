# Iteración 27-extra_recurso2

## SPEC

### Objetivo

Añadir las reservas como segunda sección de la app, accesible desde tabs, para que un usuario pueda reservar una hora disponible que tenga un profesor, ver sus propias reservas y cancelarlas, volviendo a estar disponibles.

### Requisitos

- La app pasa a tener dos tabs abajo: "Profesores" es el listado de antes y "Mis reservas". Elegimos tabs porque es lo mas habitual en móvil.
- Cada tab mantiene su pila de pantallas para que al cambiar de tab y volver, se conserva donde se estaba.
- El login sigue siendo la pantalla inicial que era antes. Los invitados ven el tab de Profesores, y el de "Mis reservas" pide iniciar sesión (redirige al login y, al entrar, lleva a Mis reservas). No se puede entrar a reservas sin sesión.
- En el detalle de un profesor se ve la lista de sus horas disponibles, como franjas horarias (una fecha con una hora inicio y hora fin), que es pública y las ocupadas no aparecen.
- Para reservar, se pulsa una hora disponible y sale un mensaje de confirmación con profesor, fecha y hora. Se puede cancelar sin que pase nada.
- Sin sesión, las horas se ven pero al pulsar lleva a iniciar sesión.
- Mientras se reserva, el botón queda deshabilitado y se ve que está cargando.
- Al reservar correcamente sale un toast, la hora deja de estar disponible en el detalle y la reserva aparece en "Mis reservas" automáticamente, sin recargar nada.
- No permite pulsar una hora ya reservada, no debe apaerecer.
- "Mis reservas" es un listado con `ion-list` que muestra solo las de ese usuario (profesor, fecha y hora), con scroll infinito, pull to refresh y los estados: ver las reservas, cargando, "sin reservas" y error con reintentar.
- Desde una reserva se puede abrir el detalle del profesor, y el botón atrás vuelve a Mis reservas.
- Para cancelar, habrá un botón claro de "Cancelar", con un mensaje de confirmación. Solo se puede cancelar las reservas del propio usuario, también lo comporbamos en backend.
- Al cancelar correctamente sale un mensaje, la reserva desaparece de la lista y la hora vuelve a estar disponible al profesor, aunque esa pantalla estuviera en memoria.
- Si falla algo sale un mensaje comprensible y no cambia nada. Si el token se rechaza, se cierra la sesión, se vuelve al login y nos lo avisa.
- Las reservas y las horas disponibles se guardan en stores compartidos.
- Al cerrar sesión o cambiar de usuario, no quedaría nada de las reservas del anterior.
- Tras cerrar sesión, el botón atrás no lleva a pantallas privadas.

### Fuera de alcance

- Editar reservas.
- Crear o borrar horas disponibles (gestión del profesor).
- Notificaciones push, PWA y demás extras.
- Cambios en el backend


## PLAN

### 1. Archivos que se van a crear o modificar

- Crear `frontend-ionic/src/pages/TabsPage.vue`: `ion-tabs` + `ion-tab-bar` inferior ("Profesores", "Mis reservas") con su `ion-router-outlet` interno, para que cada tab mantenga su pila.
- Crear `frontend-ionic/src/pages/MyBookingsPage.vue`: listado `ion-list` de reservas propias (profesor, fecha/hora) con scroll infinito, pull-to-refresh, estados cargando/"sin reservas"/error con reintentar, botón "Cancelar" por reserva y enlace al detalle del profesor; cabecera con usuario/Salir reutilizando el patrón del listado.
- Crear `frontend-ionic/tests/unit/reservas.spec.ts`: tests de store (abajo).
- Modificar `frontend-ionic/src/router/index.ts`: rutas hijas bajo `/tabs` (`teachers`, `teachers/:id`, `teachers/new`, `teachers/:id/edit`, `reservas` con `requiresAuth`, `reservas/profesor/:id` reutilizando el detalle), `/`→`/tabs/teachers`, `/login` fuera de tabs; el guard actual ya redirige a `/login?redirect=<fullPath>`.
- Modificar `frontend-ionic/src/pages/TeacherDetailPage.vue`: sección pública de horas disponibles (`teachersStore.slots`, ya filtradas a `disponible=true` por el backend) con estados carga/vacío/error; pulsar hora → alert de confirmación (profesor, fecha y hora con `formatSlotRange`); invitado → `/login?redirect=<detalle>`; con sesión → `reservasStore.createReserva` con botón deshabilitado y spinner mientras guarda. `load()` pasa a pedir también `fetchTeacherSlots(id)`.
- Modificar `frontend-ionic/src/stores/reservas.js`: `resetReservas()`; paginación en cliente para el scroll infinito (`page`/`limit: 6`, `visibleItems`, `hasMore`, avance de página); `refreshReservas()` con backup ante fallo (toast sin perder la lista); `fetchMyReservas` no vacía `items` si ya había cargados.
- Modificar rutas internas a `/tabs/...` en `TeacherListPage.vue` (router-link, `goCreate`), `TeacherFormPage.vue` (replace tras crear/editar) y `TeacherDetailPage.vue` (`goEdit`, replace tras borrar, `ion-back-button` con `default-href` según el tab de origen: Mis reservas si viene de `/tabs/reservas/...`); añadir `resetReservas()` junto a cada `resetTeachers()` por cambio de sesión/login/logout/401 (`LoginPage.vue` —incl. redirect por defecto a `/tabs/teachers`—, `TeacherListPage.vue`, `TeacherFormPage.vue`, `TeacherDetailPage.vue`).
- Sin cambios: `reservaService` (`list`/`create`/`cancel`), `teacherService.getSlots`, `utils/formatSlot.js`, `http.js`, backend (sin paginación en `/reservas` ni cambios), `frontend/`.

### 2. Pasos de implementación

1. Tabs y router: crear `TabsPage`, reestructurar rutas bajo `/tabs` conservando `requiresAuth`, y actualizar todos los enlaces/replace internos; el tab "Mis reservas" de invitado cae en el guard → login → vuelta a `/tabs/reservas`.
2. Store de reservas: `resetReservas`, paginación cliente (visible/hasMore) y refresco con backup; `createReserva`/`cancelReserva` existentes se adaptan a recalcular la paginación (cancelar ya refresca los slots del detalle en memoria si coincide el profesor).
3. Detalle: cargar slots junto al profesor, pintarlos como franjas pulsables (las ocupadas no llegan del backend) y flujo reservar (alert con profesor/fecha/hora, Cancelar sin cambios, `reservingId` deshabilita, toast OK, la hora desaparece vía `removeSlot` y la reserva aparece en Mis reservas al cambiar de tab sin recargar).
4. Mis reservas: cargar al entrar (`ionViewWillEnter`), scroll infinito sobre `visibleItems`, pull-to-refresh, aviso con reintentar al fallar cargar más si aplica por paginación cliente (sin peticiones extra), error inicial con reintentar; item → detalle del profesor en la pila del tab de reservas (el atrás vuelve a Mis reservas).
5. Cancelar: alert de confirmación (profesor, fecha/hora); éxito → toast, desaparece de la lista y la hora vuelve al detalle aunque estuviera en memoria (refresco de slots del store + recarga de slots al reentrar al detalle); error → toast sin mutar; 401 en cualquier llamada privada → `resetReservas`+`resetTeachers`, toast y `replace('/login?redirect=...')` para que el atrás no recupere pantallas privadas.
6. Sesión: `resetReservas()` en login, logout (ya con `replace('/login')`) y 401 de detalle/formulario/reservas, junto a los `resetTeachers()` existentes.

### 3. Decisiones relevantes de diseño

- Regla de capas: las páginas nunca llaman a la API; usan los stores `teachers`/`reservas`, que a su vez usan los servicios ya portados.
- Tabs con `ion-tabs` y outlet anidado por tab (patrón Ionic Vue) en vez de un menú: cada tab conserva su pila y su scroll.
- El detalle del profesor se reutiliza en ambos tabs (ruta distinta bajo `/tabs/reservas/profesor/:id`): el atrás vuelve al tab de origen y reservar funciona igual desde cualquier pila.
- Scroll infinito de Mis reservas en cliente (el backend devuelve todas sin paginar y no se toca): el store guarda todas y pagina la parte visible, reutilizando el patrón de `ensureFilled` del listado.
- Horas ocupadas imposibles de pulsar: ni se muestran (el endpoint ya filtra `disponible=true`); `removeSlot` tras reservar y `fetchTeacherSlots` tras cancelar mantienen el detalle en memoria sincronizado.
- 401 en pantallas privadas (detalle al reservar, Mis reservas): patrón de it.24/25, cerrar sesión, limpiar ambos stores y volver a login con `replace`.

### 4. Riesgos o dudas

- Conservación de pila por tab con el outlet anidado de `@ionic/vue-router`: comprobar pronto en emulador que cambiar de tab y volver mantiene detalle y posición; si no, alternativa con un outlet por tab.
- `fetchMyReservas` enriquece el nombre solo desde profesores ya cargados en el store (pág. 1): para reservas de profesores fuera de esa página el nombre puede caer al ID; completar con `teacherService.get(id)` solo en ese caso.
- Los taps sobre botones de `alertController` ya fallaron en emulador en it.25 (se resolvió con TAB+ENTER): preverlo en la verificación manual.
- `ionViewWillEnter` del detalle recarga profesor y slots al volver: confirmar que no pisa el estado `reserving` ni duplica peticiones al abrir el alert de confirmación.


## TEST_PLAN

### Pruebas manuales (API / HTTP)

| Caso | Resultado esperado | Resultado obtenido |
|---|---|---|
| Tabs Profesores/Mis reservas | Abajo hay dos tabs; "Profesores" es el listado de antes y funciona igual | Correcto por código + build (TabsPage con ion-tab-bar Profesores/Mis reservas) + en emulador (barra inferior visible, capturas) |
| Cada tab conserva su pila | Cambiar de tab y volver mantiene la pantalla y la posición donde se estaba (p. ej. detalle abierto en Profesores) | Correcto por código (outlet anidado dentro de ion-tabs) + en emulador (al volver a Profesores sigue abierto el detalle de Profesor1; Mis reservas conserva su lista, capturas) |
| Invitado en Mis reservas | Sin sesión no se entra: redirige a login y, al entrar, lleva a Mis reservas | Correcto por código (meta requiresAuth en la ruta hija + guard existente a /login?redirect=/tabs/reservas y replace al entrar) + en emulador (con el token caducado, Mis reservas llevo a login y tras entrar con A volvio a Mis reservas, capturas) |
| Login sin cambios | `/login` sigue fuera de los tabs y se llega como antes (Entrar, guardias, `?redirect=`) | Correcto por código + build (/login fuera de /tabs; redirect por defecto /tabs/teachers) |
| Horas disponibles en detalle | En el detalle se ven las franjas del profesor (fecha, hora inicio-fin), público también sin sesión | Correcto por código (sección teacher-slots con fetchTeacherSlots en load()) + en emulador (Profesor1 muestra 3 franjas con fecha y hora, captura) |
| Horas ocupadas no aparecen | Una hora ya reservada no sale en el detalle y no se puede pulsar | Correcto por código (el endpoint /horarios ya filtra disponible=true en backend, sin tocarlo; filtro extra disponible!==false en página) + en emulador (tras reservar, la hora 12/5 desaparece del detalle, captura) |
| Sin horas disponibles | Si el profesor no tiene horas, mensaje claro de vacío (no error) | Correcto por código (estado slots-empty sin error) |
| Confirmación al reservar | Al pulsar una hora sale alert con profesor, fecha y hora; Cancelar cierra sin cambios | Correcto por código (alertController con profesor y formatSlotRange; Cancelar sin handler no cambia nada) + en emulador (alert Confirmar reserva con Profesor1 Apellido1 — 12/5/2026 16:00-17:00, captura) |
| Invitado pulsa una hora | Las horas se ven, pero pulsar lleva a iniciar sesión | Correcto por código (push a /login?redirect=<detalle actual>) |
| Reservando deshabilita | Mientras se reserva, el botón queda deshabilitado y se ve cargando | Correcto por código (reservingId deshabilita el ítem y muestra spinner) |
| Reserva correcta | Toast de éxito, la hora deja de estar en el detalle y la reserva aparece en Mis reservas sin recargar | Correcto por vitest (createReserva prepende enriquecida y removeSlot quita la hora) + código (toast) + en emulador (la hora reservada desaparece del detalle y la reserva aparece primera en Mis reservas sin recargar, capturas) |
| Mis reservas (`ion-list`) | Lista solo las reservas del usuario, con profesor y fecha/hora | Correcto por código + vitest (fetchMyReservas enriquece profesor_nombre/fecha; el backend devuelve solo las del usuario autenticado) + en emulador (A ve la reserva de seed de Profesor1 12/1/2026 10:00-11:00, captura) |
| Scroll infinito en Mis reservas | Al bajar se siguen cargando reservas hasta el final de la lista | Correcto por vitest (paginación cliente: visibleItems/hasMore/fetchNextReservasPage) |
| Pull-to-refresh en Mis reservas | Recarga las reservas manteniendo el tab y su posición en la pila | Correcto por vitest (refreshReservas con backup ante error) + código (ion-refresher); emulador pendiente |
| Estado cargando | Mientras carga Mis reservas se ve indicador de carga | Correcto por código (estado reservas-loading) |
| Sin reservas | Usuario sin reservas: mensaje "sin reservas" (no error) | Correcto por código (estado reservas-empty, distinto de error) |
| Error con reintentar | Si falla la carga inicial, error comprensible con Reintentar; la lista previa se conserva si solo falla el refresco | Correcto por código + vitest (estado reservas-error con Reintentar; el refresco conserva items ante fallo) |
| Reserva → detalle profesor | Desde una reserva se abre el detalle de ese profesor y el atrás vuelve a Mis reservas | Correcto por código (router-link a /tabs/reservas/profesor/:id y default-href según tab de origen) + en emulador (desde la reserva se abre el detalle en el tab Mis reservas y el atrás vuelve a la lista, capturas) |
| Cancelar reserva (confirmación) | Botón "Cancelar" claro con alert de confirmación (profesor, fecha/hora); cancelar el alert no cambia nada | Correcto por código (botón Cancelar por ítem + alert con profesor—fecha; cancelar el alert no llama al store) + en emulador (alert Cancelar reserva con Profesor1 — 12/5/2026 16:00-17:00, captura) |
| Cancelación correcta | Mensaje de éxito, la reserva desaparece de la lista y la hora vuelve a estar disponible en el detalle aunque estuviera en memoria | Correcto por vitest (cancelReserva quita el ítem y refresca slots si el profesor está en detalle) + código (al reentrar al detalle se recargan slots); en emulador verificado tras el seed con fechas relativas: reservada la franja futura 19/12 de Profesor1, cancelada desde Mis reservas, desaparece de la lista (API: queda solo la reserva de seed) y la hora vuelve al detalle aunque la pantalla estaba en memoria (capturas). Con franjas pasadas el backend responde 400 y la UI muestra ese error sin cambiar nada (también verificado) |
| Fallo al reservar/cancelar | Mensaje comprensible y nada cambia (ni lista ni horas) | Correcto por vitest (error propaga con saveError sin mutar) + toast en página) + en emulador (toast rojo No se puede cancelar una reserva pasada y la lista no cambia, captura) |
| Token rechazado en privada | Sesión cerrada, vuelta a login avisando con toast; el atrás no lleva a pantallas privadas | Correcto por código (handleUnauthorized: resetReservas+resetTeachers, toast y replace a /login?redirect=... para que el atrás no recupere privadas); en emulador el token caducado al arrancar cerro la sesión y el guard llevo a login |
| Logout/cambio de usuario limpia | Al cerrar sesión o entrar con otro usuario no quedan las reservas del anterior | Correcto por vitest (resetReservas) + código (llamado en login, logout y 401 junto a resetTeachers) |
| Capas: sin API en vistas | `grep` sin `axios`/`fetch`/`/api` fuera de `services/` en `pages/` y `components/` | Correcto (grep en pages/ y components/: sin coincidencias) |
| Sin cambios backend / fuera de alcance | Sin editar reservas, sin gestión de horas, push ni PWA; `git diff -- src data tests frontend` vacío | Correcto (git diff -- src data tests frontend vacío; solo frontend-ionic) |


### Tests automáticos (vitest, jest)

> **Ejecución:** `npx vitest run` 30/30 en verde (6 nuevos de reservas); `npm test` 85/85; `npm run build` OK (incluye `vue-tsc`); `grep` de capas limpio; `git diff -- src data tests frontend` vacío. **Emulador (capturas):** tabs y pila por tab, redirect a login y vuelta a Mis reservas, horas en detalle, reserva creada visible en Mis reservas, cancelación correcta de una franja futura (19/12) con la hora de vuelta en el detalle y, con franjas pasadas del seed, toast de error del backend sin cambios.

- **Store `reservas` (spec nuevo):** `fetchMyReservas` enriquece `profesor_nombre` y `fecha` (desde `fecha_hora_inicio/fin` embebidos o fallback de slot); la paginación cliente expone la primera página en `visibleItems` y `fetchNextReservasPage` amplía el corte con `hasMore` correcto hasta agotar `items`.
- **Store `reservas` (refresh/reset):** `refreshReservas` recarga y ante error conserva `items`/`page` (backup) propagando para el toast; `resetReservas` vacía items, `page`, `error`, `saveError` y `hasMore`.
- **Crear/cancelar:** `createReserva` añade la reserva enriquecida arriba y quita la hora de `teachersStore.slots` (`removeSlot`); `cancelReserva` quita el ítem, recalcula la paginación y refresca los slots si el profesor coincide con el detalle en memoria; ante error, ambos propagan con `saveError` sin mutar.
- **401 (código/manual):** `http.js` hace `clearSession(true)` y las pantallas privadas hacen `resetReservas`+`resetTeachers`, toast y `replace('/login?redirect=...')`.
- **Backend (Jest):** `npm test` en verde; no se toca el backend.




## AI_LOG

### Herramienta usada
- Herramienta: opencode
- Modelo: Muse Spark 1.3
- Tipo: modelo en la nube

### Uso realizado

Se implementó la segunda sección de reservas en Ionic: tabs inferiores (Profesores/Mis reservas) con `ion-tabs` y outlet anidado por tab bajo `/tabs` en el router (`/login` queda fuera; la ruta de reservas lleva `requiresAuth`, así que el invitado es redirigido a login y vuelve a Mis reservas tras entrar), actualizando todos los enlaces internos a `/tabs/...`. El detalle del profesor muestra ahora sus horas disponibles (`fetchTeacherSlots`, el backend ya filtra `disponible=true`) y permite reservar con alert de confirmación (profesor y fecha/hora), invitado dirigido a login, botón deshabilitado con spinner mientras guarda, toast de éxito y la hora retirada del detalle vía el store. Se creó `MyBookingsPage` con `ion-list` de las reservas propias (profesor, fecha/hora), scroll infinito (paginación en cliente en el store de reservas, porque el backend de `/reservas` no pagina), pull-to-refresh con backup ante error, estados carga/vacío/error con reintentar, enlace al detalle del profesor desde el tab de reservas (el atrás vuelve a Mis reservas) y cancelación con confirmación que devuelve la hora al detalle. Se añadió `resetReservas()` y se cablea en login/logout/401 junto a `resetTeachers()`. Verificación sin emulador (pendiente, a petición del usuario): vitest 30/30 (6 nuevos de reservas), backend 85/85, `npm run build` (incluye `vue-tsc`) OK, `grep` de capas limpio y sin cambios en backend ni en `frontend/`.

### Prompt importante 1

Teniendo en cuenta la spec de la iteracion 27, quiero que hagas el plan, siguiendo el [PROJECT_SPEC.md] y [ARCHITECTURE.md]. No hagas tareas extra y minimiza el uso de tokens

### Resultado

Plan rellenado en iterations/27-extra_recurso2.md:37-64 (solo el PLAN).
Claves: faltan tabs, página Mis reservas y horas en el detalle; el store/servicio de reservas ya viene portado y /horarios ya filtra ocupadas, así que no se toca backend ni servicios. Decisiones a verificar pronto: pila por tab con outlet anidado y paginación cliente (el backend de reservas no pagina).

### Decisión del estudiante

Sin decisiones relevantes.

### Correcciones manuales

En esta iteración, comprobando el emulador se detectó un error con el seed, pues el nuevo frontend ionic intentaba comporbar con los datos que ya teniamos en un seed antiguo, y en ese todas las reservas disponibles a un profesor eran antiguas por lo que todo daba error, se cambiaron a fechas relativas y no fijas, para no tener mas ese problema.

## COMMITS RELACIONADOS

commit 18928e6 --> 26 creado plan, testplan y implementacion en recurso secundario, sin emulador probado

commit f22f35d --> 26 emulador pasa perfecto, actualizado el seed

