# Iteración 26-busqueda_filtros

## SPEC

### Objetivo

Poder buscar profesores por nombre y filtrarlos según los datos que tengamos en el backend desde una interfaz pensada para usarse en móvil, tanto con sesión como sin, no perdemos el scroll infinito ni el resto de comportamientos del listado.

### Requisitos

- El listado, el detalle y la búsqueda son públicos, osea, se pueden usar sin iniciar sesión. El listado sigue siendo la pantalla inicial.
- Arriba del listado hay una barra de búsqueda (`ion-searchbar`) para buscar por nombre o apellido. 
- Junto a la barra hay botones para indicar los filtros, nivel educativo y materia.
- Al pulsar estos, se abre una pestaña donde introducimos los datos, que se compararán con los resultados más próximos.
- La barra de buscador tiene botones "Buscar" y "Limpiar", y los filtros activos se ven claramente en la barra de búsqueda.
- La búsqueda se hace en el backend sobre todos los profesores, no solo sobre los cargados, y se pueden combinar nombre y filtros.
- Los resultados usan el mismo scroll infinito y pull to refresh que el listado. Al cambiar la búsqueda se vuelve arriba, y al refrescar se mantiene el texto y los filtros.
- Mientas se busca se ve un indicador de carga.
- Si no hay resultados, se muestra "sin resultados".
- Si falla la búsqueda, se muestra un error comprensible con reintentar. Si falla la carga de más resultados, se mantienen los anteriores y sale un aviso con reintentar al final. Si falla el pull to refresh, sale un toast.
- La búsqueda y los filtros se guardan en el store. Al volver de un detalle se mantienen texto, filtros, resultados y posición, y tras crear, editar o borrar los resutados reflejan el cambio.
- Al cerrar sesoin, cambiar de usuario o pasar a sin sesión, la búsqueda se limpia.
- Si el token caduca en una pantalla pública, se cierra la sesión, se sigue como invitado y se avisa con un toast.

### Fuera de alcance

- Crear, editar y borrar profesores (ya hechos).
- Reservas, tabs y demás extras.
- Ordenar los resultados.
- Guardar búsquedas recientes.
- Cambios en el backend.

## PLAN

### 1. Archivos que se van a crear o modificar

- Modificar `frontend-ionic/src/pages/TeacherListPage.vue`: `ion-searchbar` (nombre/apellido) con botones **Buscar** y **Limpiar**, botón de filtros (nivel/materia), `ion-modal` con inputs de materia y nivel (Aplicar/Limpiar/Cerrar), chips con los filtros activos bajo la barra, indicador de carga al buscar aunque haya resultados previos, estado "Sin resultados" (con filtros activos) distinto del "Sin datos" actual, y `scrollToTop` al cambiar la búsqueda.
- Modificar `frontend-ionic/src/stores/teachers.js`: quitar la limpieza de `filters` en `refreshTeachers` (l.146) para que el pull-to-refresh mantenga texto/filtros; con filtros activos, tras crear/editar/borrar recargar la pág. 1 filtrada en vez de la inserción local a ciegas.
- Sin cambios: `teacherService.search` (ya manda `nombre`/`nivel_educativo`/`materia`+`page`/`limit` a `/profesores/search`; el backend ya busca por nombre o apellido), store (`filters`, `setFilters`/`clearFilters`, `fetchNextPage`, `resetTeachers` ya limpia filtros), `http.js`, backend, `frontend/`.

### 2. Pasos de implementación

1. Buscador: texto en variable local inicializada desde `store.filters.nombre`; **Buscar** (o Enter) llama `setFilters({nombre, materia, nivel_educativo})` del store y hace scroll arriba; **Limpiar** llama `clearFilters()`. Nada de búsqueda en vivo por tecla.
2. Filtros: el modal edita borradores de materia/nivel; **Aplicar** confirma con `setFilters` (combinado con el texto ya buscado) y cierra; los valores activos se muestran en chips sobre el buscador.
3. Store: `refreshTeachers` sin limpiar filtros (recarga pág. 1 con la búsqueda vigente, conservando el backup ante fallo ya existente); el scroll infinito y `ensureFilled` no cambian (ya usan `search` si hay filtros).
4. Estados por pantalla: cargando (spinner visible también con resultados previos), error inicial con Reintentar (existente), "Sin resultados" si la búsqueda devuelve vacío, error al cargar más con Reintentar al final (existente), toast si falla el pull-to-refresh (existente).
5. Sesión: `ionViewWillEnter` sigue sin recargar (al volver del detalle se conservan texto, filtros, resultados y posición); login/logout ya llaman `resetTeachers()` (limpia búsqueda). Ante 401 en esta pantalla pública: `resetTeachers()` + toast con `sessionExpiredMessage` + recargar como invitado, sin redirigir a login.

### 3. Decisiones relevantes de diseño

- Regla de capas: la página nunca llama a la API; busca solo vía store → `teacherService.search` (backend, sobre todos los profesores, combinando nombre + filtros).
- Búsqueda explícita con botón Buscar, no en vivo: coincide con el SPEC y evita una petición por tecla.
- Filtros en `ion-modal` (no popover): en móvil da espacio a los dos inputs y botón Aplicar claro.
- Texto/filtros viven en el store tras Aplicar/Buscar (borrador local en página): sobreviven a ir al detalle y volver, como la posición de scroll.
- 401 en pantalla pública ≠ 401 en privada: aquí no se redirige a `/login`, se sigue como invitado con la búsqueda limpia.
- Crear/editar/borrar con filtros activos: se recarga la pág. 1 filtrada para que el resultado refleje el cambio (sin filtros se mantiene la mutación local de it.24/25).

### 4. Riesgos o dudas

- `teacherService.search` convierte el 404 del backend en lista vacía: verificar en emulador que "sin resultados" no sale como error.
- `refreshTeachers` actual limpia filtros y su backup no los guarda: al quitar la limpieza, comprobar que el backup ante fallo sigue restaurando items/página.
- Tras crear/editar/borrar con filtros, la recarga de pág. 1 pierde la posición de scroll: aceptar o refinar si se nota.
- El 401 lo limpia `http.js` (`clearSession(true)`); la página debe mostrar el toast una sola vez y no entrar en bucle al recargar como invitado.
- `scrollToTop` de `ion-content`: usar el elemento de scroll (`getScrollElement().scrollTo(0,0)`) como ya hace `ensureFilled`.


## TEST_PLAN

### Pruebas manuales (API / HTTP)

| Caso | Resultado esperado | Resultado obtenido |
|---|---|---|
| Público sin sesión | El listado es la pantalla inicial y buscar/filtrar funciona sin iniciar sesión (invitado) | Correcto por código (ruta pública it.23; búsqueda vía store sin token); emulador pendiente |
| Búsqueda por nombre/apellido | `ion-searchbar`: al pulsar Buscar aparecen solo profesores cuyo nombre o apellido coincide (backend) | Correcto por código + vitest (setFilters -> search) + en emulador (Apellido2 -> solo Profesor2 Apellido2, captura) |
| Botón Limpiar | Vacía texto y filtros y vuelve al listado completo | Correcto por código + vitest (clearFilters vuelve a list pág.1) + en emulador (vuelve al listado completo) |
| Botón de filtros (modal) | Se abre la pestaña de filtros; Aplicar filtra por materia y/o nivel educativo | Correcto por código + build (ion-modal Aplicar/Limpiar/Cerrar) + en emulador (materia Programaci -> solo Profesor4, captura) |
| Combinación nombre + filtros | Nombre y materia/nivel se aplican a la vez, no por separado | Correcto por vitest (un solo search con nombre+materia+nivel) |
| Filtros activos visibles | Los valores activos (texto, materia, nivel) se ven claramente en la barra de búsqueda | Correcto por código (chips en la cabecera) + en emulador (chips Nombre: Apellido2 y Materia: Programaci, capturas) |
| Búsqueda en backend completa | Encuentra profesores no cargados en la pantalla (no solo sobre los ya visibles) | Correcto por código (teacherService.search a /profesores/search, sin cambios) |
| Scroll infinito en búsqueda | Al bajar carga la pág. siguiente de los resultados filtrados hasta "No hay más profesores" | Correcto por vitest (fetchNextPage con filtros, append y hasMore) + previo it.23 |
| Pull-to-refresh en búsqueda | Recarga la pág. 1 filtrada y mantiene texto y filtros | Correcto por vitest (refresh mantiene filtros y recarga pág.1 filtrada) + en emulador repetido (spinner del refresher visible a mitad del gesto y tras soltar se mantienen Apellido2/chip/solo Profesor2, capturas) |
| Cambio de búsqueda vuelve arriba | Al buscar/filtrar/limpiar, el listado queda arriba del todo | Correcto por código (scrollToTop tras Buscar/Aplicar/Limpiar); emulador pendiente |
| Indicador de carga al buscar | Mientras busca se ve spinner aunque ya hubiera resultados anteriores | Correcto por código (list-searching con resultados previos + searchbar deshabilitada mientras loading); emulador pendiente |
| Sin resultados | "Sin resultados" claro, distinto del "Sin datos" general y sin error (404 del backend = vacío) | Correcto por vitest (vacío y 404 sin error) + en emulador (Zzzqqq -> Sin resultados: ningún profesor coincide, captura), distinto de Sin datos |
| Error en búsqueda | Mensaje de error comprensible con botón Reintentar que reejecuta la búsqueda | Correcto por código (estado error + Reintentar existente; el store conserva los filtros al reintentar) |
| Error al cargar más | Se mantienen los resultados anteriores y sale aviso con Reintentar al final de la lista | Correcto por vitest previo (moreError conserva items) + aviso con Reintentar existente |
| Error en pull-to-refresh | Toast de error y la lista anterior se conserva | Correcto por código (catch -> toast, backup del store) + vitest previo de refresh |
| Volver del detalle | Se mantienen texto, filtros, resultados y posición de scroll (store, sin recargar) | Correcto por código (ionViewWillEnter sincroniza y ensureFilled sin recargar; el store conserva todo) + en emulador (detalle de Profesor2 y vuelta con Apellido2/chip intactos, capturas) |
| Tras crear/editar/borrar | Al volver al listado con búsqueda activa, los resultados reflejan el cambio | Correcto por vitest (con filtros recarga pág.1 filtrada; sin filtros, mutación local it.24/25) |
| Logout/cambio de sesión limpia | Al cerrar sesión, cambiar de usuario o pasar a invitado, texto y filtros quedan vacíos | Correcto por vitest (resetTeachers limpia filters) + código (login/logout ya reseteaban; doLogout limpia borradores) |
| Token caducado en pública | Sesión cerrada, sigue como invitado en la misma pantalla (sin redirigir a login) y toast de aviso | Correcto por código (http clearSession(true) + checkSessionExpired: toast, reset y recarga como invitado sin navegar); sin prueba en vivo, emulador pendiente |
| Capas: sin API en vistas | `grep` sin `axios`/`fetch`/`/api` fuera de `services/` en `pages/` y `components/` | Correcto (grep en pages/ y components/: sin coincidencias) |
| Sin cambios backend / fuera de alcance | Sin ordenar, búsquedas recientes, reservas/tabs; `git diff -- src data tests frontend` vacío | Correcto (git diff -- src data tests frontend vacío; solo frontend-ionic) |


### Tests automáticos (vitest, jest)

> **Ejecución:** `npx vitest run` 24/24 en verde (7 nuevos it.26); `npm test` 85/85; `vue-tsc --noEmit` limpio; `npm run build` OK; `grep` de capas limpio; `git diff -- src data tests frontend` vacío. **Emulador (capturas):** búsqueda por apellido, detalle/vuelta conservando búsqueda, Limpiar, filtro por materia y sin resultados OK; pull-to-refresh repetido OK (spinner visible a mitad del gesto, filtro mantenido).

- **Store `teachers` (ampliar spec existente):** `setFilters`/`clearFilters` fijan `filters`, vuelven a pág. 1 y llaman a `search` con nombre/materia/nivel combinados (o a `list` si no hay filtros); `fetchNextPage` mantiene los mismos filtros y hace append con `hasMore` correcto.
- **Store `teachers` (refresh/reset):** `refreshTeachers` recarga pág. 1 manteniendo `filters` y restaura el backup ante error; `resetTeachers` deja `filters` vacíos.
- **Sin resultados/errores:** búsqueda sin coincidencias → `items=[]`, `total=0`, sin `error`; error de red en búsqueda inicial → `error`; error en `fetchNextPage` → `moreError` sin perder items.
- **401 (código/manual):** `http.js` hace `clearSession(true)` y la página pública muestra toast + `resetTeachers` sin navegar a `/login`.
- **Backend (Jest):** `npm test` en verde; no se toca el backend.




## AI_LOG

### Herramienta usada
- Herramienta: opencode
- Modelo: Muse Ember 1.1
- Tipo: modelo en la nube

### Uso realizado

Se implementó la búsqueda/filtros en Ionic reutilizando lo ya portado. En `TeacherListPage.vue` se añadió `ion-searchbar` con Buscar/Limpiar, modal de filtros (materia/nivel) con chips de filtros activos, estados de carga/"sin resultados", scroll arriba al cambiar la búsqueda y manejo del 401 en pantalla pública (toast + búsqueda limpia + recarga como invitado, sin navegar a login); en el store se corrigió `refreshTeachers` para no limpiar los filtros al refrescar, el 404 de búsqueda queda como vacío sin error, y tras crear/editar/borrar con filtros activos se recarga la pág. 1 filtrada (sin filtros se mantiene la mutación local de it.24/25). Se añadieron 7 tests de vitest del store (24/24 en verde), backend 85/85, `vue-tsc` y `build` correctos y `grep` de capas limpio; emulador pendiente para después, a petición del usuario.

### Prompt importante 1

ahora, realiza la implementacion necesaria para cubrir lo propuesto en esta iteracion, segun spec, plan y testplan. modifica resultado obtenido en test plan segun los resultados obtenidos. Modifica de ailog unicamente y solo la parte de uso realizado para poner un resumen del uso de ia en esta iteracion. No levantes el emulador android todavía. lo haremos despues

### Resultado

Implementación de la 26 completada (sin emulador, como pediste):
- frontend-ionic/src/pages/TeacherListPage.vue
- frontend-ionic/src/stores/teachers.js
- frontend-ionic/tests/unit/teachers.spec.ts: +7 tests it.26.

Verificación: vitest 24/24, backend npm test 85/85, vue-tsc --noEmit limpio, npm run build OK, grep de capas limpio, sin cambios en backend/frontend/. Pendiente solo la prueba en emulador.  (Se hizo más tarde y salieron las pruebas correctamente)


### Decisión del estudiante

Que la búsqueda fuese de forma explícita, con el botón buscar, es decir no en vivo mientras vas escirbiendo y la reutilizacion de search y filters del store ya portados de la web para no tocar el backend. Se hizo la parte del emulador a parte porque así se comprobaban bien las cosas antes de emular.

### Correcciones manuales

El refreshTeachers portado limpiaba los filtros al refrescar, por lo que se quitó esa limpieza para que el pull-to-refresh mantenga la búsqueda. El error 404 de búsqueda dejaba un hasMore incorrecto, por lo que se cambió para ser "sin resultados", sin error.

## COMMITS RELACIONADOS

commit 8f68743 --> 26 creado plan, testplan y implementacion sobre busqueda filtros, probado en emulador y todo pasa correctamente

