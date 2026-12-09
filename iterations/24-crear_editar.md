# Iteración 24-crear_editar

## SPEC

### Objetivo

Poder crear un profesor nuevo y editar uno existente desde formularios adaptados a móvil, validando los datos y avisando del resultado, y que al volver al listado y al detalle se vean los cambios actualizados.

### Requisitos

#### Crear profesor

- Para crear hay un botón flotante con un "+ Añadir" en el listado. 
- Para editar hay un botón "Editar" en la cabecera del detalle.
- El formulario se abre en una pantalla nueva dentro de la pila, con el botón atrás de la cabecera para cancelar. Se elige pantalla porque el formulario es largo y con teclado virtual se maneja mejor a pantalla completa.
- Puede pulsarse el boton de atras sin haber terminado la edición y se cancelan los nuevos cambios, volviendo a como estaba.
- Crear y editar usan el mismo formulario, y en editar se abre con los datos actuales del profesor.

#### Formulario

- Los campos son los que tienen nuestros porfesores en el backend actualmente.
- Cada campo usa el tipo adecuado para que el móvil saque el teclado que acepte es tipo de datos: email para el correo, teléfono o numérico para el teléfono, texto para el resto. Para el nivel educativo se usa un selector con las opciones.
- Se validan los campos obligatorios, formatos, límites (por ejemplo longitud máxima de la descripción) antes de enviar. Los errores salen justo debajo de cada campo y si sale error no se llama al backend.
- Mientras se guarda, el botón queda deshabilitado y se ve que está cargando.
- Si el backend devuelve un error (ya sea validación, permisos, sesión caducada o conexión), sale un toast con un mensaje comprensible y el formulario conserba lo escrito. 
- Si el token se rechaza, se cierra la sesión, se vuelve a la pantalla de inicio (listado) y se avisa con un toast.

#### Cancelar

- Si el usuario vuelve atrás con el formulario a medias, no se guarda nada y los datos del profesor no cambian.
- Si hay cambios sin guardar, se pregunta con un alert si quiere salir y perderlos. Funciona con el botón atrás de la cabecera, el del sistema y el del navegador.

#### Terminar

- Al crear con éxito, sale un toast de éxito, se vuelve al listado y el nuevo profesor aparece sin recargar a mano.
- Al editar con éxito, sale un toast de éxito, se vuelve al detalle y tanto el detalle como el listado muestran los datos nuevos, aunque Ionic tuviera esas pantallas en memoria.
- Si el usuario abre la URL de editar directamente, se carga el profesor desde el backend y se rellena el formulario. Si no existe o falla la carga, se muestra un error con reintentar.

#### Permisos

- Sin sesión no se llega al formulario (redirige al login).
- Para crear basta con tener sesión. Para editar, solo se ofrece el botón si el usuario tiene permiso si tiene sesió iniciada, y el backend sigue comprobándolo. Si el backend lo rechaza, se muestra un toast y no cambia nada.
- Desactivar claramente las acciones de usuario con sesión al usuario sin sesión.

### Fuera de alcance

- Borrar profesores.
- Permisos en la interfaz del resto de acciones.
- Búsqueda y filtros.
- Reservas, tabs y demás extras.
- Cambios en el backend.

## PLAN

### 1. Archivos que se van a crear o modificar

- Crear `frontend-ionic/src/components/TeacherForm.vue`: mismo contrato que `frontend/src/components/TeacherForm.vue` (props `initialData`/`saving`, evento `submit`, errores por campo) con `ion-input`/`ion-select`/`ion-textarea`; campos del backend (nombre* ≤100, apellido, materias* en coma máx.5, nivel* por selector —Primaria/Secundaria/Bachillerato/Universidad, ≤30—, precio numérico decimal ≥0, biografía ≤100); sin franjas (reservas fuera de alcance); sin llamadas API (emite al padre).
- Crear `frontend-ionic/src/pages/TeacherCreatePage.vue` y `TeacherEditPage.vue` (o una `TeacherFormPage` con modo): pantalla en pila con `ion-back-button` que cancela; create precarga vacío, edit precarga del store o del backend por `id` (deep-link; error/no existe → vista error+reintentar).
- Modificar `frontend-ionic/src/router/index.ts`: `/teachers/new` y `/teachers/:id/edit` con `requiresAuth` (invitado → `/login?redirect=`).
- Modificar `frontend-ionic/src/pages/TeacherListPage.vue`: FAB "+ Añadir" solo con sesión (invitado: acción desactivada/oculta); tras crear, el store ya añade al listado sin recarga manual.
- Modificar `frontend-ionic/src/pages/TeacherDetailPage.vue`: botón "Editar" en cabecera solo con sesión y `canModify` (misma regla web: sin `id_usuario` → true; si no, `id_usuario === user.id`); tras editar, detalle y listado muestran lo nuevo (el store ya actualiza ambos); ante 403 toast sin cambios.
- Reutilizar sin cambios: `teacherService.create/update/get`, store `createTeacher/updateTeacher` (+`saving`), `http.js` (401 limpia sesión).
- No tocar: backend, `frontend/`, borrar, filtros, reservas/tabs.

### 2. Pasos de implementación

1. Form: validación en cliente previa (obligatorios, formatos, límites web); errores bajo cada campo; sin errores → `emit`; botón deshabilitado + spinner mientras `saving`.
2. Router + guardas; FAB y Editar condicionados a sesión/permiso.
3. Create: `createTeacher` → toast éxito → `replace` al listado (el nuevo ya está arriba por el store).
4. Edit: precarga (store o `fetchTeacherById` por `id`); `updateTeacher` → toast éxito → vuelta al detalle (detalle+listado ya actualizados por el store, aunque estuvieran en memoria).
5. Errores backend → toast comprensible con form intacto; 401 → sesión cerrada, `replace` al listado + toast de aviso.
6. Cancel con cambios: `alert` de confirmación desde atrás de cabecera, `beforeRouteLeave` y listener `backButton` de Capacitor (solo si el form está sucio y es la ruta activa); sin cambios no pregunta y no llama al backend.

### 3. Decisiones relevantes de diseño

- Regla de capas: el form no llama a la API; páginas usan store/servicios.
- Misma pantalla/form para crear y editar (el form es largo; a pantalla completa con teclado virtual).
- Teclados: precio `inputmode="decimal"`, resto texto; nivel con `ion-select` (el backend no tiene campos email/teléfono en profesor).
- 403 de edición ajena: el botón se oculta por `canModify`, pero el backend manda y el toast cubre la carrera.

### 4. Riesgos o dudas

- `backButton` de Capacitor vs `beforeRouteLeave` de `@ionic/vue-router`: verificar en emulador que el atrás del sistema dispara la confirmación y no sale sin preguntar.
- Validación exacta del backend al crear/editar (mensajes 400): confirmar contra el controlador actual para mapear el toast.


## TEST_PLAN

### Pruebas manuales (API / HTTP)

> Backend desde raíz (`npm run seed` una vez, `node src/server.js`); app desde `frontend-ionic/` (`npm run dev` + `cap sync`/`run android` para emulador). Usuarios A `usuario.a@example.com / 123456`, B `usuario.b@example.com / 123456`.

| Caso | Resultado esperado | Resultado obtenido |
|---|---|---|
| FAB "+ Añadir" en listado | Con sesión hay FAB para crear; sin sesión la acción está desactivada/oculta | Correcto en emulador (FAB con A y B; invitado sin FAB, captura) |
| Botón Editar en detalle | Con sesión y permiso hay "Editar" en cabecera; sin sesión o ajeno no se ofrece | Correcto en emulador (A ve Editar en propio; B no lo ve en profesor de A, capturas) |
| Form en pantalla nueva | Crear/editar abren pantalla en pila con atrás de cabecera para cancelar | Correcto en emulador (capturas "Nuevo/Editar profesor" con ATRÁS) |
| Atrás sin terminar cancela | Salir a medias no guarda nada; el profesor queda como estaba | Correcto en Playwright (descarte confirmado → lista sin "Temporal") |
| Mismo form, edit precarga | Editar abre con los datos actuales del profesor | Correcto en emulador (captura precargada) + vitest (`teacherToFormData`) |
| Campos y teclados | Campos del backend; precio numérico, nivel con selector (Primaria/Secundaria/Bachillerato/Universidad), resto texto | Correcto en emulador (capturas + selector con las 4 opciones) |
| Validación previa sin llamar | Obligatorios/límites (nombre ≤100, máx.5 materias, nivel ≤30, precio ≥0, bio ≤100) → error bajo cada campo, sin petición | Correcto en emulador (captura errores por campo) + vitest (7 casos en verde) |
| Guardando deshabilita | Al enviar, botón deshabilitado con indicador hasta resolver | Correcto por código (`:disabled="saving"` + spinner, `saving` del store) |
| Error backend con toast | 400/403/conexión → toast comprensible y el form conserva lo escrito | Correcto por código (catch con toast, sin reset del form) + vitest (el error se propaga) |
| Token rechazado | 401 → sesión cerrada, vuelta al listado y toast de aviso | Correcto por código (`handleUnauthorized`: toast + `replace('/teachers')`; `http.js` limpia la sesión) |
| Atrás con cambios pregunta | Alert de descarte en atrás de cabecera, del sistema y del navegador; sin cambios no pregunta | Correcto en emulador (alerta única en cabecera y sistema, capturas) + Playwright (SALIR SIN GUARDAR vuelve al listado) |
| Crear OK vuelve al listado | Toast de éxito, vuelta al listado y el nuevo aparece sin recarga manual | Correcto en emulador (nuevo arriba sin recarga; `valid=true` en logcat) + Playwright |
| Editar OK actualiza todo | Toast de éxito, vuelta al detalle; detalle y listado con datos nuevos aun en memoria | Correcto en emulador (detalle y lista con el cambio, capturas) + Playwright |
| URL de editar directa | Abre `/teachers/:id/edit` o F5: carga del backend y rellena; inexistente/fallo → error + reintentar | Correcto por código (`loadTeacher` por `id` con vista error+reintentar); arranque directo verificado en Playwright |
| Sin sesión al login | Entrar a crear/editar sin sesión redirige a `/login?redirect=` | Correcto por código (`requiresAuth` en ambas rutas, mismo patrón it.22) |
| 403 en ajeno | Editar profesor de otro → toast y no cambia nada (aunque el botón ya lo oculta) | Correcto en emulador (B no ve Editar en profesor de A) + código (catch con toast; el store no muta si falla) |
| Capas: form sin API | `grep` sin `axios`/`fetch`/`/api` fuera de `services/` en `pages/` y `components/` | Correcto (`grep` en `pages/` y `components/`: sin coincidencias) |
| Sin cambios backend / fuera de alcance | Sin borrar/filtros/reservas/tabs; `git diff -- src data tests frontend` vacío; `npm test` en verde | Correcto (`git status` limpio en `src data tests frontend`; `npm test` 85/85 en verde) |


### Tests automáticos (vitest, jest)

> **Ejecución:** `npx vitest run` (15/15) y `npm test` (85/85) en verde, `vue-tsc` limpio; emulador `Medium_Phone_API_37.0` (`cap sync` + `run android`, capturas por `screencap`, API real); Playwright + Chrome headless contra `npm run dev` para el flujo completo crear/editar/descarte con selectores precisos.

- **Form (`tests/unit/teacherForm.spec.ts`, nuevo, 7/7 en verde):** `validateTeacherForm` (obligatorios, límites web, precio) y mapeos `teacherToFormData`/`formDataToPayload`. Total vitest: 15/15 (3 session + 5 teachers it.23 + 7 form).
- **Store `teachers` (regresión it.24, en verde):** `createTeacher` añade arriba con `feedbackMessage`; `updateTeacher` actualiza item y detalle; el error se propaga para el toast.
- **Permisos/guardas/descarte (manual):** `requiresAuth` con `?redirect=`, `canEdit` igual que web (sin `id_usuario` → true), 403 → toast sin cambios, `isDirty` + `alert` en atrás de cabecera/`beforeRouteLeave`/`backButton`: solo código, pendiente emulador.
- **Backend (Jest):** `npm test` 85/85 en verde; `vue-tsc --noEmit` limpio; no se toca el backend.




## AI_LOG

### Herramienta usada
- Herramienta: opencode
- Modelo: Muse Spark 1.3
- Tipo: modelo en la nube

### Uso realizado

Se implementó crear/editar en Ionic: `utils/validateTeacher.js` puro y testeable (mismas reglas y mensajes que el form web, más `TEACHER_NIVELES` y mapeos teacher/form/payload), `components/TeacherForm.vue` (ion-input/select/textarea con errores por campo, `isDirty`/`markClean`, emite payload), `pages/TeacherFormPage.vue` (modos create/edit, precarga del store o backend por `id` con error+reintentar, toast de éxito/error, 401 con vuelta al listado, confirmación de descarte en atrás de cabecera/`beforeRouteLeave`/listener `backButton` de Capacitor), rutas `/teachers/new` y `/teachers/:id/edit` con `requiresAuth`, FAB "+" solo con sesión y botón Editar con `canEdit` igual que web. Verificación: vitest 15/15, backend 85/85, `vue-tsc` limpio, `grep` de capas limpio.

Prueba en emulador: FAB y Editar visibles solo con permiso (A ve Editar en propio, B no en ajeno); crear con validación por campo y selector de nivel, guardado con `valid=true` en logcat y nuevo arriba del listado; editar con cambio reflejado en detalle y lista; descarte con alerta única en atrás de cabecera y del sistema (el doble aviso reportado quedó en un solo `beforeRouteLeave`). Playwright en Chrome headless: login A, crear, editar y descarte con SALIR SIN GUARDAR (vuelta al listado sin el temporal). Sin verificar en vivo: toast de error de backend y 401 (código + vitest). Incidencia de datos: al limpiar mis profes de prueba el filtro también borró los 14 de seed (además de los míos); se restauró con `npm run seed` (14 profes + A/B), lo que eliminó también 3 profes de prueba creados antes por el usuario desde el navegador.

### Prompt importante 1

Teniendo en cuenta la spec de la iteracion 24, quiero que hagas el plan, siguiendo el [PROJECT_SPEC.md] y [ARCHITECTURE.md]. No hagas tareas extra y minimiza el uso de tokens 

### Resultado

Plan escrito en iterations/24-crear_editar.md:53-85: form Ionic compartido crear/editar (mismos campos y límites que web, sin franjas), rutas con requiresAuth, FAB y Editar condicionados a sesión/canModify, toasts de éxito/error, 401 al listado, confirmación de descarte en los tres atrases, y reutilización sin cambios de servicio/store/http.js.

### Decisión del estudiante

Decisión de probar todos y cada uno de los casos de la app hasta el momento manualmente, donde se vió el bug de los mensajes duplicados explciado abajo.

### Correcciones manuales

Se vió un problema con las confirmaciones de los mensajes a la hora de salir de crear un profesor o de editarlo. Te da un mensaje de confirmacion y si pulsabas "si, quiero salir", se mostraba el mensaje dos veces


## COMMITS RELACIONADOS

commit 4a8df41 -->  24 añadido todo sobre la iteracion crear y editar sobre el emulador android, funciona

