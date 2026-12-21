# Iteración 28-extra_PWA

## SPEC

### Objetivo

Que la app se pueda instalar en el móvil como una PWA y esté desplegada en internet con HTTPS. Si no hubiese conexión lo muestra con un mensaje.

### Requisitos

- La app tiene un manifest con nombre, nombre corto, colores, modo de pantalla completa y pantalla de inicio correcta.
- Hay iconos de varios tamaños para que se vea bien en la pantalla de inicio en móvil.
- La app tiene un service worker que guardará en caché los archivos de la app como html, js, css y iconos, para que arranque aunque no haya conexión.
- Los datos del backend (profesores, reservas, login...) no se guardan en caché, para no enseñar información vieja ni de otro usuario.
- Sin conexión, la app arranca y muestra un aviso como una una banda arriba: "Sin conexión" en lugar de error en el navegador. Las pantallas que necesitan datos muestran el mensaje de error de conexión con reintentar, como ya hacen.
- Sin conexión no se puede crear, editar, borrar, reservar ni cancelar: se avisa con un mensaje y no se pierde lo escrito en el formulario.
- Al recuperar la conexión, el aviso desaparece solo y reintentar funcionar.
- La app se despliega en un hosting con HTTPS (ej:Netlify, Vercel o Firebase Hosting), con lo necesario para que recargar o abrir una URL directa no dé un 404.
- Desde la app desplegada se puede hablar con el backend, así que el backend debe estar accesible por HTTPS.
- La URL de despliegue y la variable con la dirección del backend de producción estará todo en el README.
- El login, el listado, las reservas y el resto siguen funcionando igual que antes con la app instalada.
- Tras cerrar sesión en la app instalada, el botón atrás no lleva a pantallas privadas y otro usuario que entre no debe poder acceder a las pantallas del anterior.

### Fuera de alcance

- Notificaciones push.
- Funcionar con datos offline (guardar listados para verlos sin conexión).
- Sincronizar acciones hechas sin conexión.
- Publicar en tiendas de aplicaciones.
- Cambios en backend, salvo muy necesarios

## PLAN

### 1. Archivos que se van a crear o modificar

- Crear `frontend-ionic/src/components/OfflineBanner.vue`: banda superior global "Sin conexión" (estado inicial `navigator.onLine` + listeners `online`/`offline`); se monta en `App.vue` sobre el `ion-router-outlet`.
- Crear `frontend-ionic/public/icons/icon-192.png`, `icon-512.png`, `maskable-512.png`, `apple-touch-icon.png`: generados desde el `favicon.png` existente en `public/`.
- Crear `frontend-ionic/public/_redirects`: `/* /index.html 200` (fallback SPA en Netlify para recarga/URL directa sin 404).
- Modificar `frontend-ionic/vite.config.ts` y `frontend-ionic/package.json` (+lock): añadir `vite-plugin-pwa` (`generateSW`) con manifest (name/short_name "App Profes", `display: standalone`, `start_url/scope: /`, colores del tema Ionic por defecto, iconos) y precaché de assets hasheados del build.
- Modificar `frontend-ionic/src/main.ts`: registro del service worker (`virtual:pwa-register`, solo build de producción).
- Modificar `frontend-ionic/index.html`: título "App Profes", `theme-color`, `apple-touch-icon`, metas para pantalla de inicio (el enlace al manifest lo inyecta el plugin).
- Modificar solo si al verificar hace falta (`TeacherFormPage.vue` crear/editar, `TeacherDetailPage.vue` reservar/borrar, `MyBookingsPage.vue` cancelar): aviso previo "Sin conexión" sin llamar al backend y sin limpiar el formulario; los listados/detalle ya muestran el error `status: 0` de `http.js` con reintentar.
- Modificar `frontend-ionic/.env.example`: ejemplo de producción con `VITE_API_BASE_URL=https://…/api` (sin tocar el `.env` local).
- Modificar `frontend-ionic/README.md`: URL de despliegue, URL HTTPS del backend, variable de entorno de producción, pasos de despliegue e instalación como PWA.
- Sin cambios previstos: backend (`src/app.js:12` ya usa `cors()` abierto), `services/`, `stores/`, `router/` (guardias y `replace('/login')` en logout ya existentes), `frontend/`, `android/`/Capacitor.

### 2. Pasos de implementación

1. Plugin PWA: instalar `vite-plugin-pwa`, configurarlo en `vite.config.ts` y registrar el SW en `main.ts`; comprobar que `npm run build` genera `dist/manifest.webmanifest` y `dist/sw.js` sin romper el build de Capacitor.
2. Manifest e iconos: generar los iconos en `public/icons/` y ajustar `index.html`.
3. Estrategia de caché: precaché/cache-first solo para estáticos same-origin (html, js, css, iconos); todo lo que vaya a la API (`/api`, otro origen: login, profesores, reservas) queda fuera — `NetworkOnly`, nunca se cachea.
4. Banner offline: crear `OfflineBanner.vue` y montarlo en `App.vue`; al recuperar conexión (`online`) desaparece solo.
5. Mutaciones sin conexión: verificar en cada acción mutante (crear/editar/borrar profesor, reservar, cancelar) que sin conexión avisa, no llama/no muta stores y no pierde lo escrito; corregir solo donde no se cumpla.
6. Comprobación offline en producción (`npm run build` + `vite preview` o el hosting): primera carga online instala el SW; tras cortar la red la app arranca, se ve la banda y las pantallas muestran error con reintentar; al volver la red, reintentar funciona.
7. Despliegue: frontend en Netlify (base `frontend-ionic`, build `npm run build`, publish `dist`, `_redirects`, variable `VITE_API_BASE_URL=https://…/api` en el hosting) y backend accesible por HTTPS en un hosting Node (p. ej. Render/Railway), sin cambios de código salvo que el despliegue lo exija; documentar ambas URLs y la variable en `frontend-ionic/README.md`.
8. Regresión: login, listado, detalle y reservas funcionan igual con la app instalada; tras logout el atrás (`replace('/login')` + resets existentes) no lleva a pantallas privadas y otro usuario no ve datos del anterior (la API nunca se cachea); `npm run build`, vitest y grep de capas (sin `axios`/`fetch`/`/api` fuera de `services/`).

### 3. Decisiones relevantes de diseño

- `vite-plugin-pwa` con `generateSW` en vez de service worker manual: precachea los assets hasheados del build sin mantener una lista manual; el registro solo ocurre en producción, así dev/emulador Android quedan igual que antes.
- Caché solo de estáticos same-origin y API siempre a red: arranca offline pero nunca sirve datos viejos ni de otro usuario (y respeta el fuera de alcance "datos offline").
- El estado de conexión vive en el propio banner (sin store nuevo): `navigator.onLine` inicial + eventos `online`/`offline`; las pantallas reutilizan sus estados de error con reintentar ya existentes.
- Logout y guardias se reutilizan tal cual (ya hacen `replace('/login')` y limpian stores); `start_url: /` lleva al listado público, así que ni el acceso instalado ni el atrás exponen pantallas privadas.
- Netlify para el frontend por el `_redirects` simple; el backend se despliega tal cual en HTTPS (CORS ya abierto) y solo se tocaría `src/` con aviso previo si el hosting lo exigiera.

### 4. Riesgos o dudas

- Compatibilidad de `vite-plugin-pwa` con Vite 8 + `@vitejs/plugin-legacy` del proyecto: verificar instalación/build en el paso 1; si falla, alternativa mínima: service worker manual en `public/` con caché runtime de estáticos.
- La primera visita debe ser online para que el SW precachee antes de poder arrancar sin conexión e instalarse; en iOS no hay prompt de instalación (solo "Añadir a pantalla de inicio"), por eso el `apple-touch-icon`.
- Persistencia del backend desplegado: guarda en `data/database.json` (filesystem); si el hosting es efímero los datos se pierden al reiniciar/re-desplegar — documentarlo en el README y, si el hosting lo permite, montar volumen o re-seed; no se cambia a BD por estar fuera de alcance.
- Mezcla http/https: en producción `VITE_API_BASE_URL` debe ser `https://…` o el navegador bloqueará las llamadas (mixed content).
- Caché de una versión anterior tras redesplegar: el plugin limpia cachés obsoletas (`cleanupOutdatedCaches`, `autoUpdate`); verificar en la comprobación offline que se sirve la app nueva.


## TEST_PLAN

### Pruebas manuales (API / HTTP)

| Caso | Resultado esperado | Resultado obtenido |
|---|---|---|
| Manifest válido | DevTools → Application sin errores: nombre, nombre corto, colores, `display: standalone`, `start_url/scope: /` y pantalla de inicio correctos | Correcto por build + preview: `dist/manifest.webmanifest` con name/short_name "App Profes", `theme_color: #3880ff`, `display: standalone`, `start_url/scope: /`, `lang: es` e iconos 192/512/maskable |
| Instalar la PWA | Chrome ofrece instalar (o botón del navegador) y la app instalada abre en pantalla completa sin barra del navegador | Correcto en el emulador (Chrome, página en `http://localhost:4173` vía `adb reverse`): el menú ⋮ ofrece "Install and create shortcut", el diálogo muestra "App Profes" con su icono y al instalar queda el acceso en la pantalla de inicio; al abrirlo, la actividad en primer plano es `WebappActivity` (standalone, sin barra de URL), aunque el render se ve negro en captura por la GPU del emulador en este host. En Chrome de escritorio el SW controla la página (`navigator.serviceWorker.controller` tras recargar en `vite preview`) |
| Iconos en pantalla de inicio | Iconos de 192, 512, maskable y `apple-touch-icon` se ven bien, sin pixelar ni recortar, en la pantalla de inicio del móvil | Correcto: además de generados en 192×192, 512×512, maskable 512×512 y apple 180×180 (`public/icons/`), el icono "AP / App Profes" se ve nítido en la pantalla de inicio del emulador tras instalar la PWA desde Chrome |
| Arranque sin conexión (precaché) | Tras una primera carga online, sin red la app instalada / recargada arranca (html/js/css/iconos desde caché), no la pantalla de error del navegador | Correcto en `vite preview` + Chrome real (Playwright): precaché `workbox-precache-v2` con el shell; con `setOffline(true)` + recarga la app arranca sin pantalla de error del navegador |
| API nunca en caché | Sin red no se sirven profesores/reservas/login viejos (reinspeccionar DevTools → Cache Storage: solo estáticos, ninguna respuesta `/api`) y no aparecen datos de otro usuario | Correcto: en preview las cachés solo contienen el precaché de estáticos (`apiCached: []`) y el SW generado registra `NetworkOnly` para rutas `/api`; en el código, `generateSW` precachea solo assets del build, nunca respuestas de la API |
| Banda "Sin conexión" | Sin conexión se ve arriba la banda "Sin conexión" en cualquier pantalla, en lugar de un error del navegador | Correcto: en preview + Chrome con red cortada se ve la banda global de `OfflineBanner` (montado en `App.vue`); también por vitest (banda visible offline, oculta online, `tests/unit/offlineBanner.spec.ts`). En emulador (ventana visible), con modo avión la banda roja aparece arriba tras fallar la carga: como el WebView mantiene `navigator.onLine=true`, la banda se activa además con los eventos `app:offline`/`app:online` que emite `http.js` ante fallos/éxitos reales de red (arreglo posterior a la primera prueba en emulador, con su test) |
| Pantallas con datos sin conexión | Listado, detalle y Mis reservas muestran su mensaje de error de conexión con **Reintentar** (como antes), no pantalla en blanco | Correcto por código + preview: sin backend/red, el `status: 0` de `http.js` alimenta los estados de error con Reintentar ya existentes (listado, detalle, Mis reservas sin cambios) |
| Mutaciones sin conexión | Crear/editar/borrar profesor, reservar y cancelar avisan "sin conexión", no cambian nada en backend ni en la lista y **no se pierde lo escrito** en el formulario | Correcto por código + vitest: `http.js` rechaza cualquier petición sin conexión con `status: 0` "Sin conexión…" antes de llamar al backend (`tests/unit/httpOffline.spec.ts`); los `catch` de `TeacherFormPage`/`TeacherDetailPage`/`MyBookingsPage` muestran el toast y conservan formulario/estado (verificado leyendo las páginas; sin cambios en ellas) |
| Recuperar conexión | La banda desaparece sola al volver la red y Reintentar carga los datos sin recargar la página a mano | Correcto: en preview + Chrome, al quitar el offline la banda desaparece (recuento 0) sin recargar a mano; por vitest, el evento `online` oculta la banda. En emulador, al desactivar el modo avión y pulsar Reintentar el listado carga y la banda desaparece (en ese entorno la recuperación llega por el `app:online` de la primera petición con éxito) |
| Despliegue HTTPS + fallback SPA | La URL desplegada es HTTPS válida; recargar y abrir URL directa (`/tabs/teachers`, `/login`, ruta con `:id`) no da 404 | Correcto: sitio en Netlify (`https://jaimeprofesapp.netlify.app`, vía `netlify.toml` en la raíz). Tras desactivar el estudiante la protección Edge Access que dejaba la URL en 401 y crear la variable `VITE_API_BASE_URL=https://app-profes-api.onrender.com/api` con redespliegue (clear cache), se verificó: `/`, `/manifest.webmanifest`, `/sw.js` e iconos → 200; rutas profundas `/tabs/teachers`, `/tabs/reservas` y `/login` → 200 con el `index.html` (fallback SPA sin 404); y el bundle de producción (`index-D3rIMCxu.js`) contiene la URL de Render y ya no `localhost:3000` |
| Backend HTTPS desde producción | Desde la app desplegada, la consola no muestra mixed content y login/listado/reservas funcionan contra `VITE_API_BASE_URL` de producción en `https://…/api` | Correcto: backend desplegado en Render (`https://app-profes-api.onrender.com`, Blueprint desde `render.yaml` con build `npm install && npm run seed`); verificado `GET /api/health` → `{"status":"ok"}`, login de Usuario A → token emitido, `GET /api/profesores` → 14 profesores, y CORS `access-control-allow-origin: *` para el origen de Netlify, sin tocar el código del backend |
| README al día | `frontend-ionic/README.md` contiene la URL de despliegue, la URL HTTPS del backend y la variable `VITE_API_BASE_URL` de producción | Correcto: URLs reales `https://jaimeprofesapp.netlify.app` y `https://app-profes-api.onrender.com/api` (variable incluida) en la sección "PWA y despliegue en producción" |
| Sigue funcionando igual instalada | Login/logout, listado (scroll/pull-to-refresh), detalle, crear/editar/borrar y reservas funcionan igual que antes con la app instalada | Correcto en emulador con ventana visible (recorrida completa): login como Usuario A (el token guardado de sesiones anteriores había caducado → 401 → login, y tras entrar funciona), listado con sesión, tab Mis reservas con la reserva de seed de Profesor1, detalle del profesor con sus horas disponibles y botón atrás de vuelta a Mis reservas, modo avión con banda + error con Reintentar y recuperación al volver la red. Sin cambios en páginas, stores ni router (solo `App.vue`, `main.ts`, `http.js`); vitest 34/34 y build OK |
| Logout y otro usuario | Tras cerrar sesión, el botón atrás no lleva a pantallas privadas (`replace('/login')` + guardias); un segundo usuario no ve reservas/datos del anterior | Correcto: por código (sin tocar logout/guardias/`reset*`, ya cableados en iteraciones anteriores) + API nunca cacheada verificado en preview, y en emulador: tras SALIR (confirmación) se llega a `/login` con `replace` y el botón atrás se queda en login, sin volver a Mis reservas ni al detalle |
| Capas y alcance | `grep` sin `axios`/`fetch`/`/api` en `pages/` y `components/` (incl. `OfflineBanner` y `App.vue`); sin cambios en `frontend/` web ni en backend salvo lo necesario y avisado | Correcto: grep sin coincidencias en `pages/`/`components/`; `git status` sin cambios en `src/`, `data/`, `tests/` del backend ni en `frontend/` web (salvo la modificación preexistente de `iterations/27…`, ajena a esta sesión) |


### Tests automáticos (vitest, jest)

> **Ejecución:** `npx vitest run` en `frontend-ionic/` 34/34 en verde (4 nuevos, incl. el caso `app:offline`/`app:online`); `npm run build` OK (incluye `vue-tsc`, genera `dist/manifest.webmanifest` + `dist/sw.js`); `npm test` en raíz 85/85; eslint/prettier OK en los ficheros tocados. Comprobación real de SW/offline en Chrome de escritorio contra `vite preview` (Playwright, script temporal ya borrado): tras la primera carga el SW controla la página, las cachés solo precachean estáticos (sin URLs `/api`), con red cortada la app recarga y se ve la banda "Sin conexión", y al recuperarla la banda desaparece. Recorrida en emulador Android **con ventana visible** (APK debug, `cap sync` + `assembleDebug`): arranque y listado contra el backend (`10.0.2.2`), login de Usuario A tras caducar el token guardado, Mis reservas, detalle con horas y atrás, modo avión con banda roja "Sin conexión" (vía `app:offline`) + error con Reintentar sin datos viejos, recuperación al desactivar el modo avión, y logout con atrás que se queda en login. Instalación PWA probada en el Chrome del emulador (`localhost:4173` vía `adb reverse`): menú "Install and create shortcut" → diálogo "App Profes" → icono AP en la pantalla de inicio y actividad `WebappActivity` al abrirla (el render standalone sale negro en captura por la GPU del emulador en este host; los datos no cargaron en esa prueba porque Chrome no puede llamar a la API en `10.0.2.2` desde una página en localhost — artefacto de la red del emulador, sin efecto en producción HTTPS). Despliegue realizado después por el estudiante: backend en Render (`https://app-profes-api.onrender.com`, health/login/listado verificados, CORS `*`) y sitio en Netlify (`https://jaimeprofesapp.netlify.app`) con `netlify.toml` en la raíz y la variable de producción; Edge Access desactivado por el estudiante y reverificado: URL pública 200 en `/`, manifest, SW e iconos, fallback SPA 200 en rutas profundas y bundle de producción apuntando a `https://app-profes-api.onrender.com/api` (sin `localhost`), tras crear la variable en Netlify y redesplegar con clear cache.

- **`OfflineBanner` (vitest nuevo, `tests/unit/offlineBanner.spec.ts`):** con `navigator.onLine=false` se pinta "Sin conexión"; con `true` no; los eventos `offline`/`online` hacen aparecer/desaparecer la banda sin recargar; y con `onLine=true` (WebView del emulador en modo avión) los eventos `app:offline`/`app:online` de `http.js` la muestran/ocultan igual.
- **Guarda offline de `http` (vitest nuevo, `tests/unit/httpOffline.spec.ts`):** sin conexión, una mutación (`http.post`) se rechaza con `{ status: 0, message: "Sin conexión…" }` sin llamar al backend.
- **Regresión (vitest existente):** la suite previa de `frontend-ionic/` sigue en verde (el plugin PWA no afecta a dev ni a los tests; el SW solo se registra en producción).
- **Build (automático):** `npm run build` genera `dist/manifest.webmanifest` y `dist/sw.js` (precaché de 23 entradas: html/js/css/iconos; ruta `/api` en `NetworkOnly`); el build de Capacitor no se ve afectado al no tocar `android/` ni `capacitor.config.ts`.
- **Backend (jest):** `npm test` en raíz en verde (85/85); sin cambios en `src/`, `data/`, `tests/`.

## AI_LOG

### Herramienta usada
- Herramienta: opencode
- Modelo: Muse Spark 1.3
- Tipo: modelo en la nube

### Uso realizado

Se implementó la PWA de la iteración 28 en `frontend-ionic/`: `vite-plugin-pwa` (`generateSW`) con manifest "App Profes" (`standalone`, `start_url/scope: /`, tema `#3880ff`, iconos 192/512/maskable generados desde el favicon, `apple-touch-icon`), service worker registrado solo en producción desde `main.ts` que precachea únicamente estáticos (html/js/css/iconos) y deja toda la API (`/api`) en `NetworkOnly` para no servir jamás datos viejos ni de otro usuario. Se añadió `OfflineBanner.vue` (banda global "Sin conexión" montada en `App.vue`, con `navigator.onLine` y eventos `online`/`offline`, sin store nuevo) y una guarda en `services/http.js` que sin conexión rechaza cualquier petición con `{ status: 0, message: "Sin conexión…" }` antes de llamar al backend — así crear/editar/borrar/reservar/cancelar avisan sin ejecutarse y los formularios no pierden lo escrito, reutilizando los `catch` y estados con Reintentar ya existentes (sin tocar páginas, stores ni router). Se añadió el fallback SPA `public/_redirects` para Netlify, el ejemplo de producción `VITE_API_BASE_URL=https://…/api` en `.env.example` y la sección de despliegue (Netlify + backend HTTPS, con URLs plantilla a sustituir al desplegar) en el README de `frontend-ionic/`; el backend no se modificó (ya tenía CORS abierto). Verificación inicial sin emulador Android: vitest 33/33 en ese momento (banner y guarda offline), `npm run build` OK con `manifest.webmanifest`/`sw.js` generados, jest del backend 85/85, eslint/prettier limpios, y una comprobación real con Chrome contra `vite preview` (script temporal de Playwright, ya borrado) que confirmó el control por el SW, la ausencia de `/api` en caché, el arranque offline con la banda visible y su desaparición al recuperar la conexión. Después, en una primera prueba en emulador se detectó que la banda no aparecía en modo avión porque el WebView mantiene `navigator.onLine=true`: se arregló haciendo que `http.js` emita `app:offline`/`app:online` ante fallos/éxitos reales de red y que `OfflineBanner` los escuche (con su test; suite 34/34), y se reprobó en el emulador. Finalmente se hizo una recorrida completa en el emulador **con ventana visible** (login de Usuario A tras caducar el token guardado, listado, Mis reservas, detalle con horas, atrás, modo avión con banda y recuperación, logout con atrás que se queda en login) y se instaló la PWA desde el Chrome del emulador (`adb reverse` a `localhost:4173`): Chrome ofreció "Install and create shortcut", el icono AP quedó en la pantalla de inicio y la actividad instalada es `WebappActivity` (standalone), aunque su render sale negro en captura por la GPU del emulador en este host. El despliegue público lo realizó después el estudiante (backend en Render verificado: health, login de Usuario A y 14 profesores; sitio en Netlify con `netlify.toml` en la raíz), y el sitio de Netlify quedó público tras desactivar el estudiante la protección Edge Access (respondía 401 a visitantes anónimos), verificándose que el bundle de producción apunta a la API de Render.

### Prompt importante 1

elabora un testplan similar al que hicimos en la iteracion 27 pero sobre esta iteracion 28. sigue el [PROJECT_SPEC.md] y la [ARCHITECTURE.md], no hagas tareas extra y minimiza el uso de tokens

### Resultado

TEST_PLAN rellenado en iterations/28-extra_PWA.md:77-103 (solo esa sección; sin implementar ni ejecutar nada, la 28 aún no está hecha).
- Manuales (15 casos): manifest/instalación, iconos, arranque offline con precaché, API nunca en caché, banda "Sin conexión", error con Reintentar en pantallas con datos, mutaciones offline sin perder el formulario, recuperación de conexión, HTTPS + fallback SPA sin 404, backend HTTPS sin mixed content, README al día, funcionamiento igual instalada, logout/atrás sin pantallas privadas ni datos de otro usuario, y capas/alcance.
- Automáticos: nuevo test unitario de OfflineBanner (visible offline, eventos online/offline), regresión de la suite vitest existente, npm run build generando dist/sw.js + manifest.webmanifest, y jest del backend en verde.
- Todos los "Resultado obtenido" quedan como Pendiente, a rellenar al implementar (regla 6 de AGENTS.md).

### Decisión del estudiante

Como se decidió optar por este extra, para su funcionamiento se usó render.com y netlify.com con el objetivo de tener un backend accesible desde https, además del frontend ionic a modo de PWA, que sirve la aplicación también por https y asi chrome permite instalarla.
En readme queda guardado todo lo necesario de como conectar con esa web estática a modo de PWA creada en esta iteración.

Se ha decidido también en relación al recurso nuevo de reservas, que puedas añadir franjas horarias disponibles al crear o editar un profesor, ya que antees solo se podia hacer desde la seed puesto que esos formularios se hicieron antes del recurso secundario.

### Correcciones manuales

No tanto como corrección manual, pero al crear las cuentas si se tuvo que crear una variable de entorno o enviorment variable en render para que cargase correctamente el backend, sin ella nos daba un error por el que no podía continuar.

Introducir nuevos datos a formulario de crear y editar profesor.

## COMMITS RELACIONADOS

commit 046cb1f --> 28 añadir fechas disponibles a crear y editar profesores
commit be02645 --> 28 arreglos de readme e iteracion, Ahora terminada
commit a525a7f --> 28 readme: guia completa para probar la PWA y URLs de produccion
commit 964e111 --> 28 despliegue netlify verificado, testplan cerrado
commit 48f7b72 --> 28 despliegue render verificado y URLs reales en README
commit b3f0a67 --> 28 netlify.toml en la raiz
commit f3a0dfd --> 28, conectando con render y netlify para hacerlo deplegable con https
commit 0e9f5e5 --> 28 emulador pasa perfecto
commit d153616 --> 28, hechos plan, testplan e implementcion, sin emulador


