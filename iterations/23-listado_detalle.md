# Iteración 23-listado_detalle

## SPEC

### Objetivo

Que la pantalla principal de la app sea el listado de profesores, se cargan más elementos al hacer scroll y actualice al tirar la página hacia abajo, y que desde ahí se pueda acceder al detalle de los profesores, indicando si está cargando, si no hay datos o si ha fallado algo.

### Requisitos

#### Listado

- La pantalla principal pasa a ser el listado de profesores y sustituye a la pantalla provisional de la iteración anterior. 
- Cada elemento muestra lo básico para identificar al profesor: nombre en grande junto a materias que imparte.
- El botón de cerrar sesión esta en la cabecera del listado, con la misma confirmación de la iteración anterior. En la cabecera también se ve quién ha iniciado sesión.
- El listado es público dentro de la app: se podría ver sin sesión, de modo que cambiaremos de la iteracion antererior que un usuario si accede al listado como pagina inicial, y puede acceder al detalle.
- Paginación usa scroll infinito: al llegar al final de la lista se piden más profesores  y se añaden debajo de los que ya hay, sin perder su posición.
- Cuando ya no quedan más profesores, se deja de pedir y se muestra un texto breve de no hay más.
- Se puede actualizar el listado tirando hacia abajo. Al actualizar se vuelve a cargar desde la primera página y se descartan los datos anteriores o filtros que se hayan usado (posteriormente se haran filtros).
- Mientras se carga la página se muestra un indicador de carga. 
- Si no hay profesores, se muestra un mensaje de "sin datos", distinto al de error, y se puede actualizar igualmente.
- Si fallase la carga de la primera página, se muestra un mensaje de error compresible con un botón de reintentar, distinto al de sin datos.
- Si falla la carga de una página adicional, se mantienen los profesores que ya estaban y se muestra al final de la lista un aviso con un botón de reintentar. No se vuelve a pedir en bucle.
- Si falla el pull to refresh, se mantienen los datos que ya había y se avisa con un toast.
- Los datos del listado (profesores, página actual, si quedan más, cargando, error) se guardan en el store compartido, no solo en la pantalla.

#### Detalle

- Es posible acceder a detalle sin sesión iniciada.
- Al pulsar un profesor se abre su detalle en una pantalla nueva dentro de la pila de navegación, con el botón atrás de la cabecera para volver al listado. El detalle es una vista de lectura que crece mas tarde tendrá el boton hacer reserva y así el botón atrás del sistema funciona de forma natural.
- El detalle muestra más información que el listado, toda la que tenemos de cada profesor.
- Mientras se carga el detalle se muestra un indicador, y si el profesor no existe o falla la carga se muestra un mensaje de error con reintentar.
- Si el usuario abre el detalle por la URL o recarga estando en él, se carga igualmente el profesor.
- Al volver de detalle a listado se mantiene la posición y los profesores que ya teniamos, sin recargar desde cero.
- Si algo cambia en un profesor mientras su pantalla está en memoria, al volver a verla se ven los datos actualizados, es decir recagramos la página.
- Si se cierra sesión y entra otro usuario, el listado y el detalle no conservan nada del usuario anterior.


### Fuera de alcance

- Búsqueda y filtros.
- Crear, editar y borrar profesores, y los botones para ello.
- Permisos en la interfaz.
- Reservas y tabs.
- Cambios en el backend.

## PLAN

### 1. Archivos que se van a crear o modificar

- Modificar `frontend-ionic/src/router/index.ts`: `/` redirige al listado; rutas públicas `'/teachers'` y `'/teachers/:id'` (sin `requiresAuth`); quitar `/home` protegido como principal.
- Modificar `frontend-ionic/src/stores/teachers.js` (adaptado de `frontend/src/stores/teachers.js`): estado de paginación infinita en store (`items`, `page`, `hasMore`, `loading`, `error`, `loadingMore`, `moreError`, `refreshing`); acciones `fetchFirstPage`, `fetchNextPage` (append), `refresh` (reset a pág.1), `resetTeachers` (al logout).
- Crear `frontend-ionic/src/pages/TeacherListPage.vue`: cabecera (usuario + logout con confirmación it.22), `IonInfiniteScroll` + `IonRefresher`, item nombre+materias, estados carga/vacío/error+reintento y error-append/toast.
- Crear `frontend-ionic/src/pages/TeacherDetailPage.vue`: `IonPage` lectura a pila, back nativo, carga por `id` de ruta (deep-link), `ionViewWillEnter` recarga si ya estaba en memoria, estados carga/error+reintento.
- Modificar/eliminar `frontend-ionic/src/pages/HomePage.vue`: sustituir por listado (eliminar o dejar como redirección).
- Reutilizar sin cambios `frontend-ionic/src/services/teacherService.js` (`list`, `get`) y `http.js` (`VITE_API_BASE_URL`, `Bearer`, `{status,message}`).
- No tocar: backend, `frontend/`, filtros/búsqueda, CRUD, permisos, reservas/tabs.

### 2. Pasos de implementación

1. Store: añadir `hasMore/loadingMore/moreError/refreshing`; `fetchFirstPage` replace, `fetchNextPage` append con `hasMore = items.length < total`; `refresh` resetea a pág.1; `resetTeachers` limpia listado+detalle.
2. Router: rutas públicas listado/detalle, redirect `/` al listado.
3. ListPage: header + lista; infinite scroll pide `fetchNextPage` y deshabilita con `hasMore`; refresher llama `refresh`; error pág.1 con reintento, error pág.+ con aviso+reintento al final, error refresh con toast manteniendo datos.
4. DetailPage: `fetchTeacherById(id)` al montar y en `ionViewWillEnter`; vista solo lectura con toda la info; atrás vuelve sin recargar lista.
5. Logout: misma confirmación it.22 + `resetTeachers` para no filtrar datos entre usuarios.
6. Verificación manual según TEST_PLAN (sin backend nuevo).

### 3. Decisiones relevantes de diseño

- Regla de capas (`AGENTS.md`): pages usan store/servicios, nunca `axios`/`fetch` directo.
- `hasMore` por `total` del backend; texto "no hay más" al final; sin peticiones en bucle.
- Pila Ionic conserva scroll/posición del listado; detalle no recarga listado al volver.
- `ensureFilled` en `TeacherListPage`: si la pág.1 no llena la pantalla, se encadenan `fetchNextPage` hasta llenar o agotar (`hasMore`); sin esto el scroll infinito nunca se disparaba en pantallas altas (detectado en emulador).
- Errores separados: `error` (pág.1) vs `moreError` (append) vs toast (refresh).

### 4. Riesgos o dudas

- Formato paginado real de `GET /profesores` (`profesores/total/page/limit`): confirmar contra backend actual.
- Comportamiento `IonInfiniteScroll` + `complete()/disabled` y `IonRefresher` en vacío/error.


## TEST_PLAN

### Pruebas manuales (API / HTTP)

> Backend desde raíz (`npm run seed` una vez, `node src/server.js`); app desde `frontend-ionic/` (`npm run dev`). Usuarios A `usuario.a@example.com / 123456`, B `usuario.b@example.com / 123456`.

| Caso | Resultado esperado | Resultado obtenido |
|---|---|---|
| Principal es el listado | `/` redirige a `/teachers` con listado; sin `HomePage` provisional | Correcto en emulador (captura: arranque abre `Profesores`; `HomePage` eliminada) |
| Item muestra nombre+materias | Cada fila: nombre en grande + materias, sin detalle completo | Correcto en emulador (capturas: nombre grande + materias, sin botones CRUD) |
| Cabecera con usuario y logout | Header con usuario en sesión y logout con misma confirmación it.22 (cancelar no hace nada) | Correcto en emulador (A y B en cabecera; alert de confirmación; invitado ve Entrar) |
| Listado y detalle públicos | Sin sesión se ve `/teachers` y se entra a `/teachers/:id`; nada redirige a `/login` | Correcto en emulador (listado y detalle sin sesión; login solo vía Entrar) |
| Scroll infinito añade sin perder posición | Al final se piden más y se añaden debajo, manteniendo scroll | Correcto en emulador (auto-relleno 1-12 al abrir + scroll manual hasta 13-14; capturas) |
| Fin de lista | Sin más profesores: no más peticiones + texto breve "no hay más" | Correcto en emulador (captura: "No hay más profesores.") |
| Pull-to-refresh recarga desde pág.1 | Tirar abajo recarga pág.1 y descarta datos anteriores | Correcto en emulador (gesto vuelve arriba con datos; con backend caído: toast y datos intactos, captura) |
| Carga inicial | Primera carga muestra indicador de carga | Correcto por código (`ion-spinner` si lista vacía; la carga local es tan rápida que no se capturó) |
| Vacío distinto de error | Sin profesores: mensaje "sin datos" + refresher sigue funcionando | Correcto por código (vista propia + refresher activo). Vacío real no reproducible con seed (14 profes) |
| Error pág.1 con reintento | Fallo inicial (backend caído): mensaje comprensible + reintentar, distinto del vacío | Correcto en emulador (captura vista error+REINTENTAR con backend caído; al rearrancar y reintentar recupera el listado, captura) |
| Error pág.+ mantiene datos | Fallo al pedir más: lista intacta + aviso al final con reintentar, sin bucle | Correcto por código + vitest (conserva items, `moreError`+reintentar; guarda `loadingMore` evita bucle) |
| Error refresh con toast | Fallo al tirar: datos intactos + toast de aviso | Correcto en emulador (captura toast rojo "No se pudo conectar...", datos intactos) + vitest (restaura backup) |
| Estado en store compartido | `teachers` guarda items/página/hasMore/cargando/error (Pinia), no solo estado local | Correcto (Pinia; 5 tests vitest en verde) |
| Detalle en pila con atrás | Pulsar abre detalle en pantalla nueva con back de cabecera; atrás sistema vuelve al listado | Correcto en emulador (push + ATRÁS en cabecera + keyevent 4 vuelve al listado, capturas) |
| Detalle con toda la info | Detalle lectura con todos los campos (más que el item) | Correcto en emulador (capturas Prof1/Prof5: precio, nivel, materias, bio) + smoke API |
| Detalle carga/error+reintento | Cargando: indicador; id inexistente/fallo: error + reintentar | Correcto por código + smoke API (id inexistente → `null`/404 → vista error+reintentar) |
| Deep-link/recarga en detalle | Abrir `/teachers/:id` directo o F5 carga igual | Correcto por código (carga por `$route.params.id` en `mounted`) |
| Volver conserva listado | Volver de detalle: misma posición e items, sin recarga desde cero | Correcto en emulador (atrás sistema → misma lista sin recarga, captura) |
| Revisitar actualiza | Dato cambiado con detalle en memoria: al volver se ven datos nuevos (`ionViewWillEnter`) | Correcto por código (`ionViewWillEnter` recarga) |
| Cambio de usuario no filtra | Logout A → login B: listado/detalle sin restos de A | Correcto en emulador (logout A → login B: "Usuario B (Sin Datos)", lista recargada sin restos, capturas) |
| Capas: pantallas no llaman API | `grep` sin `axios`/`fetch`/`/api` fuera de `services/` | Correcto (`grep` en `pages/`: sin coincidencias) |
| Sin cambios backend / fuera de alcance | Sin filtros/CRUD/permisos/reservas/tabs; `git diff -- src data tests frontend` vacío; `npm test` en verde | Correcto (`git diff` vacío; `npm test` 85/85 en verde) |


### Tests automáticos (vitest, jest)

> **Ejecución:** `npx vitest run` desde `frontend-ionic/` (8/8) y `npm test` desde raíz (85/85, regresión backend sin cambios); resto verificado en vivo en emulador `Medium_Phone_API_37.0` (`.env` con `10.0.2.2`, `cap sync` + `run android`, capturas por `screencap`).

- **Store `teachers` (`tests/unit/teachers.spec.ts`, nuevo, 5/5 en verde):** `fetchTeachers(1)` reemplaza y calcula `hasMore` por `total`; `fetchNextPage` añade y al llegar a `total` pone `hasMore:false`; error en pág.+ conserva items con `moreError`; `refreshTeachers` resetea a pág.1 y ante fallo conserva datos y relanza; `resetTeachers` vacía listado+detalle. Total vitest: 8/8 (3 session + 5 teachers).
- **Detalle/router/API (smoke + código):** `push` a `/teachers/:id`, back conserva posición, deep-link carga por `id`, `ionViewWillEnter` recarga (código); API real: 14 profes, pág.1=6 y pág.2=6 con claves de resumen, detalle con todos los campos, id inexistente → `null`/404.
- **Backend (Jest):** `npm test` 85/85 en verde; no se toca el backend. `vue-tsc --noEmit` limpio.




## AI_LOG

### Herramienta usada
- Herramienta: opencode
- Modelo: Muse Spark 1.3
- Tipo: modelo en la nube

### Uso realizado

Se implementó el listado con scroll infinito y el detalle en Ionic: store `teachers` ampliado (`hasMore`/`loadingMore`/`moreError`/`refreshing`, `fetchNextPage` con append, `refreshTeachers` con backup ante fallo, `resetTeachers` al logout), router con rutas públicas `/teachers` y `/teachers/:id` (`/` y `/home` redirigen al listado), `TeacherListPage` (`IonInfiniteScroll`+`IonRefresher`, estados carga/vacío/error/append/toast, cabecera con usuario y logout con confirmación) y `TeacherDetailPage` (lectura, back nativo, carga por `id` en `mounted`+`ionViewWillEnter`); `HomePage` eliminada y `LoginPage` redirige a `/teachers`.

Prueba en emulador `Medium_Phone_API_37.0` (backend en PC con `.env` a `10.0.2.2`, `cap sync` + `run android`, interacción por `adb` y capturas con `screencap`): listado público con 14 profes, auto-relleno 1-12 + scroll hasta 13-14 y "No hay más profesores", detalle Prof1/Prof5 con toda la info, atrás del sistema conserva el listado, login A/B con usuario en cabecera, confirmación de logout (cancelar no hace nada; confirmar va a login), cambio A→B sin restos, pull-to-refresh con datos intactos y, con backend parado, toast rojo de error manteniendo datos y vista de error con REINTENTAR que recupera el listado al rearrancar el backend. Hallazgo en emulador: con 6 ítems la pantalla no llenaba y el infinito no se disparaba; se añadió `ensureFilled` (requirió rebuild + resync + reinstall). Sin verificar en vivo: estado vacío (no reproducible con seed) y error en pág.+ (cubiertos por código + vitest).

### Prompt importante 1

elabora un testplan similar al que hicimos en la iteracion 22 pero sobre esta iteracion 23. sigue el [PROJECT_SPEC.md] y la [ARCHITECTURE.md], no hagas tareas extra y minimiza el uso de tokens

### Resultado

TEST_PLAN de la it.23 escrito en iterations/23-listado_detalle:81-112 con el formato de la 22: 21 casos manuales (uno por requisito + capas + regresión backend) con columna de resultado vacía, y automáticos (store teachers + regresión Jest, Ionic solo manual).

### Decisión del estudiante

Sin decisiones importantes

### Correcciones manuales

Sin correcciones 

## COMMITS RELACIONADOS

commit f81d50e -->  23 añadido todo sobre la iteracion listado detalle sobre el emulador android, funciona

