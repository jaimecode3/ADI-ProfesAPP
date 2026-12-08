# Iteración 25-borrar

## SPEC

### Objetivo

Poder borrar un profesor con confirmación, y que la interfaz solo ofrezca editar y borrar cuando el usuario tenga la sesion iniciada y los haya creado, avisando siempre del resultado y viendo lo que ha cambiado al volver al listado.

### Requisitos

- Hay un botón "Borrar" en el detalle, al lado de editar.
- Antes de borrar sale un alert preguntando si se está seguro, con el nombre del profesor, y botones de cancelar y borrar.
- Cancelar cierra el alert y no cambia nada.
- Mientras se borra, el botón o el elemento queda deshabilitado y se ve que está cargando.
- Si sale bien, sale un toast de confirmación y el profesor desaparece del listado sin recargar a mano.
- Si se borra desde el detalle, después se vuelve al listado y el detalle borrado no se puede recuperar con el botón atrás.
- Si se borra el último profesor cargado en la pagina y quedan páginas, el listado sigue funcionando con el scroll infinito. Si se queda vacío, sale el mensaje de "sin datos".
- Si el backend devuelve un error (permisos, profesor que ya no existe, sesión caducada o conexión), sale un toast con un mensaje comprensible y el profesor sigue en el listado.
- Si el token se rechaza, se cierra la sesión, se vuelve al login y se avisa con un toast.
- Editar y borrar solo aparecen en los profesores donde el usuario tiene permiso, y en el resto no se muestran, sin dejar botones que no hacen nada.
- Al iniciar o cerrar sesión no queda nada guardado del usuario anterior.
- Tras crear, editar o borrar, al volver al listado o al detalle se ven los cambios porque usamos el estado compartido, aunque ionic ya las tuviera cargadas.
- Si se borra un profesor y su detalle seguía en memoria, no se puede volver a verlo, quiza cerrando esa pantalla de ionic.

### Fuera de alcance

- Búsqueda y filtros.
- Reservas, tabs y demás extras.
- Crear y editar (ya hechos), salvo los permisos del botón de editar.
- Cambios en el backend.

## PLAN

### 1. Archivos que se van a crear o modificar

- Modificar `frontend-ionic/src/pages/TeacherDetailPage.vue`: añadir botón "Borrar" junto a "Editar" (solo si `canModify`, misma regla it.24: con sesión y (`!id_usuario` o `id_usuario === user.id`)); `alertController` de confirmación con nombre del profesor (Cancelar/Borrar); estado `deleting` (botones deshabilitados + spinner); éxito → toast + `replace('/teachers')` (no vuelve al detalle con atrás); error → toast comprensible sin mutar; 401 → `handleUnauthorized` (cierra sesión + `resetTeachers` + `replace('/login?redirect=')` + toast).
- Modificar `frontend-ionic/src/stores/teachers.js`: adaptar `deleteTeacher(id)` al scroll infinito (ya existe con lógica web de `fetchTeachers(page)`): quitar el item en local, `total--`, recalcular `hasMore = items.length < total`, limpiar `selectedTeacher` si coincide; si `items` queda vacío → `hasMore=false` para mostrar "sin datos"; sin refetch completo para no perder posición. Reutilizar `saving`/`saveError`/`feedbackMessage`; el error se propaga para el toast.
- Modificar `frontend-ionic/src/pages/TeacherListPage.vue`: solo asegurar `ensureFilled()` tras borrar (si quedan páginas, el infinito sigue) y estado vacío existente (`list-empty`); `resetTeachers()` al cambiar de usuario (login/logout) para no dejar datos del anterior.
- Reutilizar sin cambios: `teacherService.remove`, `http.js` (errores `{status,message}`, 401 limpia sesión), `toastController`/`alertController`, patrón `handleUnauthorized` de `TeacherFormPage.vue`.
- No tocar: backend, `frontend/`, búsqueda/filtros, reservas/tabs, crear/editar (salvo renombrar `canEdit` a `canModify` si se usa para ambos botones).

### 2. Pasos de implementación

1. Store: `deleteTeacher` con borrado local + `total--` + `hasMore` recalculado + limpieza de `selectedTeacher`; sin `fetchTeachers` completo.
2. Detalle: botones Editar/Borrar solo con `canModify`; alert con nombre; Cancelar cierra sin cambios.
3. Borrado: `deleting=true` deshabilita; `deleteTeacher` → toast éxito → `replace('/teachers')` (cierra la vista Ionic, el atrás no recupera el detalle).
4. Errores: 403/404/conexión → toast y el profesor sigue en listado; 401 → sesión cerrada, `resetTeachers`, vuelta a `/login` + toast.
5. Listado: tras borrar, `hasMore` permite seguir con infinito; si vacío, mensaje "sin datos"; `resetTeachers` en cambio de sesión.

### 3. Decisiones relevantes de diseño

- Regla de capas: la página usa store/servicio, nada de API directa.
- `replace` en vez de `push` al salir del detalle borrado para sacarlo de la pila de Ionic (requisito "no recuperable con atrás" + "cerrando esa pantalla").
- Borrado optimista solo en local (sin refetch de página) para conservar posición de scroll y modelo append de it.23.
- Mismo `canModify` para Editar y Borrar (el backend sigue siendo quien autoriza; 403 → toast).

### 4. Riesgos o dudas

- `deleteTeacher` actual hace `fetchTeachers(page)` (modelo paginado web): confirmar que el cambio a borrado local no rompe `page/totalPages` usados por `refreshTeachers`.
- `ionViewWillEnter` del detalle podría recargar un profesor recién borrado al volver con gesto atrás: verificar que `replace` + `clearSelectedTeacher` lo evita en emulador.


## TEST_PLAN

### Pruebas manuales (API / HTTP)

| Caso | Resultado esperado | Resultado obtenido |
|---|---|---|
| Botón Borrar en detalle | Junto a Editar hay "Borrar" solo con sesión y permiso | Pendiente |
| Alert de confirmación | Al pulsar Borrar sale alert con nombre y botones Cancelar/Borrar | Pendiente |
| Cancelar no cambia nada | Cancelar cierra el alert; sigue en listado y detalle | Pendiente |
| Borrando deshabilita | Al confirmar, botón deshabilitado con indicador hasta resolver | Pendiente |
| Borrar OK con toast | Toast de éxito y desaparece del listado sin recarga manual | Pendiente |
| Vuelta al listado sin retorno | Tras borrar se vuelve al listado; atrás no recupera el detalle | Pendiente |
| Infinito tras borrar último | Si quedan páginas el infinito sigue; si vacío sale "Sin datos" | Pendiente |
| Error backend con toast | 403/404/conexión → toast comprensible y sigue en listado | Pendiente |
| Token rechazado | 401 → sesión cerrada, vuelta a `/login` y toast | Pendiente |
| Permisos Editar/Borrar | Sin sesión o ajeno no se muestran; sin botones muertos | Pendiente |
| Cambio de sesión limpia | Al iniciar/cerrar sesión no quedan datos del anterior | Pendiente |
| Estado compartido actualizado | Tras borrar se ve el cambio aunque hubiera pantallas en memoria; detalle en memoria no revisible | Pendiente |
| Capas: sin API en vistas | `grep` sin `axios`/`fetch`/`/api` fuera de `services/` | Pendiente |
| Sin cambios backend / fuera de alcance | Sin filtros/reservas/tabs; `git diff -- src data tests frontend` vacío; `npm test` en verde | Pendiente |


### Tests automáticos (vitest, jest)

> **Ejecución:** `npx vitest run` desde `frontend-ionic/` y `npm test` desde raíz; `vue-tsc --noEmit` limpio.

- **Store `teachers` (ampliar spec existente):** `deleteTeacher` quita el item, `total--`, recalcula `hasMore`, limpia `selectedTeacher` si coincide; vacío → `hasMore=false`; el error se propaga sin mutar.
- **Permisos (código/manual):** `canModify` igual que web; 401 → `clearSession` + `resetTeachers`.
- **Backend (Jest):** `npm test` en verde; no se toca el backend.




## AI_LOG

### Herramienta usada
- Herramienta: opencode
- Modelo: Muse Spark 1.3
- Tipo: modelo en la nube

### Uso realizado

### Prompt importante 1

### Resultado


### Decisión del estudiante

### Correcciones manuales

## COMMITS RELACIONADOS

commit x -->  

