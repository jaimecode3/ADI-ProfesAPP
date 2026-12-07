# Iteración 21-setup_frontend_ionic

## SPEC

### Objetivo

Dejar preparado el entorno para que funcione en móvil con Ionic y Vue, con su estructura de carpetas y la conexión al backend que ya tenemo hecho, de forma que arranque y se pueda abrir desde el emulador.

### Requisitos

- El proyecto se crea con el CLI de Ionic, a partir de la plantilla blank con Vue, en la carpeta `/frontend-ionic` del mismo repositorio. El proyecto es nuevo y no una copia del de la práctica 4.
- El stack es Ionic Vue, el router de Ionic y Pinia para el estado compartido, el estado compartido deberia mantenerse como estaba, o cambios mínimos.
- La estructura de carpetas separa las pantallas (`pages`), los componentes (`components`), el estado compartido (`stores`) y el acceso al backend (`services`).
- Los componentes y pantallas nunca van a  llamar directamente a la API, solo usan los servicios o los stores.
- Los servicios y los stores se reutilizan de la práctica 4 con los menos cambios posibles. Se apunta en una tabla qué se ha reutilizado sin cambios, qué se ha adaptado y por qué, y qué es nuevo, para luego pasarla a ARCHITECTURE.md y tener el registro de lo que hemos puesto.
- La dirección del backend se configura con una variable en un archivo `.env`, que no se sube a git, y hay un `.env.example` sin credenciales. En el `.env.example` se explica qué dirección poner según se pruebe desde el navegador o el emulador de Android (donde `localhost` no vale).
- La aplicación arranca en el navegador y se puede abrir desde el emulador de Android hablando con el backend real.
- Hay una pantalla inicial vacía que sirve para comprobar que todo arranca.
- Hay dos usuarios de prueba, uno con datos y otro sin ellos, y suficientes profesores en la base de datos para probar la carga de más páginas del listado.
- El README inicial explica cómo instalar, arrancar el backend, arrancar la app, abrirla en el emulador y qué usuarios de prueba usar.
- Se crea o actualiza el archivo de contexto para el agente con el stack, la estructura y las reglas de trabajo: no implementar nada fuera de la SPEC de la iteración y no tocar el backend sin avisar.

### Fuera de alcance

- Login, listado y cualquier otra pantalla funcional.
- Formularios, validaciones y estilos propios.
- Tabs, PWA, notificaciones push y los demás extras.
- Cambios en el backend.

## PLAN

### 1. Archivos que se van a crear o modificar

**Normalización de carpeta (cumplir SPEC literal):**
- Mover el contenido de `frontend-ionic/myApp/` a `frontend-ionic/` (el SPEC pide el proyecto en `/frontend-ionic`, no en un subdirectorio). Incluye `package.json`, `capacitor.config.ts`, `ionic.config.json`, `vite.config.ts`, `index.html`, `src/`, `public/`. Eliminar `frontend-ionic/myApp/` tras el traslado. Alternativa si da problemas con git: recrear con `ionic start frontend-ionic blank --type vue` y copiar; no copiar nada de `frontend/` (proyecto nuevo).

**Dependencias y configuración base (modificar):**
- `frontend-ionic/package.json`: añadir `pinia` (^2, misma major que práctica 4) y `axios` (^1.7, misma que `frontend/`). No añadir Element Plus (se sustituye por componentes Ionic; ver decisiones).
- `frontend-ionic/src/main.ts`: registrar Pinia (`createPinia()`) manteniendo `IonicVue` y `router`. Sin cambios en CSS core de Ionic.
- `frontend-ionic/vite.config.ts`: ya tiene alias `@` a `./src`; verificar que sigue tras el traslado. Sin más cambios.
- `frontend-ionic/.gitignore`: asegurar que `.env` y `.env.local` están ignorados (la plantilla ya ignora `dist/`, `node_modules/`; añadir `.env*` salvo `.env.example`).
- `frontend-ionic/capacitor.config.ts`: mantener `webDir: 'dist'`; no se toca `appId` en esta iteración.

**Variables de entorno (crear):**
- `frontend-ionic/.env.example` (versionado, sin secretos): define `VITE_API_BASE_URL` con comentarios de qué valor poner según entorno (navegador → `http://localhost:3000/api`; emulador Android → `http://10.0.2.2:3000/api` o IP LAN del PC p. ej. `http://192.168.1.X:3000/api`; `localhost` dentro del emulador apunta al propio emulador y no vale).
- `frontend-ionic/.env` (local, no versionado): copia de trabajo apuntando al backend real para desarrollo.

**Estructura de carpetas (crear, vacías donde aplique por fuera de alcance):**
- `frontend-ionic/src/pages/HomePage.vue`: pantalla inicial vacía de comprobación (sustituye a `src/views/HomePage.vue` de la plantilla; ver decisiones `pages` vs `views`).
- `frontend-ionic/src/components/`: se crea la carpeta; queda vacía o con placeholder en esta iteración (formularios y listados son fuera de alcance).
- `frontend-ionic/src/services/http.js`, `authService.js`, `teacherService.js`, `reservaService.js`: porte desde `frontend/src/services/` (ver tabla).
- `frontend-ionic/src/stores/session.js`, `teachers.js`, `reservas.js`: porte desde `frontend/src/stores/` (ver tabla).
- `frontend-ionic/src/utils/formatSlot.js`: porte tal cual (dependencia de `reservas`).
- `frontend-ionic/src/router/index.ts`: re-apuntar a `pages/HomePage.vue`, mantener `createRouter` de `@ionic/vue-router` con `createWebHistory`.
- `frontend-ionic/src/App.vue`: sin cambios (ya monta `<ion-app><ion-router-outlet/>`).

**Documentación y contexto de agente (crear/actualizar):**
- `frontend-ionic/README.md` (nuevo, inicial): instalar, arrancar backend (`npm run seed` + `npm run dev`), arrancar app (`npm install`, `ionic serve` / `npm run dev`), abrir en emulador Android (`ionic cap run android` previo `ionic build` + backend escuchando en `0.0.0.0` y `.env` con IP correcta), usuarios de prueba A/B.
- `AGENTS.md` en raíz (o `frontend-ionic/AGENTS.md` si se prefiere alcance local; decidir uno y referenciarlo desde el otro): stack (Ionic Vue + `@ionic/vue-router` + Pinia + Axios), estructura (`pages/`, `components/`, `stores/`, `services/`), reglas (no implementar nada fuera del SPEC de la iteración activa; no tocar `src/` del backend ni `frontend/` web sin avisar; pantallas/componentes nunca llaman a la API directamente).
- `iterations/21-Setup_frontend_ionic.md`: rellenar TEST_PLAN y tabla de reutilización al ejecutar.

**No se tocan en esta iteración:** `src/` (backend), `data/seed.js`, `frontend/` (SPA práctica 4), `PROJECT_SPEC.md` y `ARCHITECTURE.md` (se actualizarán al terminar la implementación, no en el plan).

### 2. Pasos de implementación

1. **Paso 0 — Normalizar carpeta:** mover `frontend-ionic/myApp/*` (incluidos dotfiles salvo `node_modules/`, `dist/`) a `frontend-ionic/`, borrar `myApp/`, reinstalar (`npm install`) y comprobar `npm run dev` sigue arrancando la plantilla blank. Si el traslado rompe paths, recrear con `ionic start` blank Vue en temporal y comparar.
2. **Paso 1 — Dependencias:** `npm install pinia axios` dentro de `frontend-ionic/`; registrar Pinia en `src/main.ts`; arranque en navegador (`ionic serve` o `npm run dev`) para verificar que no hay conflicto Ionic 9 + Pinia.
3. **Paso 2 — Entorno:** crear `.env.example` con la tabla navegador/emulador y `VITE_API_BASE_URL`; crear `.env` local; verificar que `import.meta.env.VITE_API_BASE_URL` llega a `services/http.js` (log temporal o pantalla Home mostrando la URL base, retirar después si se considera fuera de alcance).
4. **Paso 3 — Estructura:** crear `src/pages/`, `src/components/`, `src/stores/`, `src/services/`, `src/utils/`; mover `src/views/HomePage.vue` → `src/pages/HomePage.vue` y actualizar el import en `src/router/index.ts`; simplificar la Home a pantalla vacía de comprobación (título + texto "arranque OK" + URL base en uso, sin login ni listado).
5. **Paso 4 — Portar capa de datos con cambios mínimos:** copiar `http.js`, `authService.js`, `teacherService.js`, `reservaService.js`, `session.js`, `teachers.js`, `reservas.js`, `formatSlot.js` desde `frontend/src/`; adaptar solo lo imprescindible (alias `@` ya existe; `VITE_API_BASE_URL`; extensiones de import si TS exige `.js` explícito). No adaptar lógica de negocio ni UI. Rellenar la tabla de reutilización (apartado 3) con el estado final real.
6. **Paso 5 — Router Ionic:** confirmar `createRouter` de `@ionic/vue-router` + `createWebHistory`, ruta `/` → redirect `/home` → `pages/HomePage.vue` dentro de `<ion-page>`; comprobar navegación sin errores en consola.
7. **Paso 6 — Verificación en navegador:** backend con `npm run seed` + `npm run dev` en raíz; app Ionic con `npm run dev`; abrir `http://localhost:8100` (o puerto que indique Ionic), Home visible sin errores; (opcional, sin UI funcional) llamada manual de `teacherService.list()` desde consola para probar que `http.js` inyecta base URL y normaliza errores `{ status, message }`.
8. **Paso 7 — Verificación en emulador Android:** `ionic build` + `npx cap add android` (solo si no existe `android/`) + `ionic cap run android`; backend escuchando accesible desde el emulador (host `0.0.0.0`, puerto permitido en firewall); `.env` con `http://10.0.2.2:3000/api` (emulador oficial) o IP LAN; comprobar que la Home abre y habla con el backend real (p. ej. health o listado vía consola/servicio, sin construir pantalla de listado).
9. **Paso 8 — Datos de prueba:** reutilizar seed existente sin modificarlo: usuario A `usuario.a@example.com / 123456` (con datos: creador de 14 profesores `prof-1…prof-14`, 1 reserva `res-a-1`), usuario B `usuario.b@example.com / 123456` (sin datos); 14 profesores bastan para probar paginación del listado futuro (`limit=5` → 3 páginas en backend, `limit=6` en store actual). Documentarlos en el README; no crear usuarios nuevos ni cambiar `seed.js` (cambios en backend fuera de alcance).
10. **Paso 9 — README + contexto de agente:** redactar `frontend-ionic/README.md` (instalar, backend, app, emulador, usuarios) y `AGENTS.md` (stack, estructura, reglas); verificar que `.env` no se sube a git (`git status`).
11. **Paso 10 — Cierre:** rellenar TEST_PLAN con resultados manuales (navegador + emulador), completar AI_LOG y commits; dejar `PROJECT_SPEC.md` y `ARCHITECTURE.md` pendientes para la actualización posterior a la implementación (no en este plan).

### 3. Decisiones relevantes de diseño

- **Ionic Vue + `@ionic/vue-router`, no `vue-router` puro:** la plantilla blank usa `createRouter` de `@ionic/vue-router` (que envuelve a `vue-router` v5) para animaciones y `<ion-router-outlet>`. Se mantiene aunque la SPA web use `vue-router` v4 directamente; es requisito del SPEC y evita romper transiciones nativas.
- **`pages/` en lugar de `views/`:** el SPEC pide `pages/` para pantallas. La plantilla trae `views/`; se renombra a `pages/` y se actualiza el router. Es el único cambio estructural aceptado; todo lo demás (stores/services) conserva nombres y API.
- **Pinia sí, Element Plus no:** Pinia se añade porque el SPEC lo exige y los stores de la práctica 4 dependen de él. Element Plus no se porta: es UI de escritorio, incompatible con el look móvil; en Ionic se usarán componentes `ion-*` en iteraciones futuras. Los stores no importan Element Plus, así que el porte no lo necesita.
- **JS tal cual, sin migrar a TS en esta iteración:** la plantilla es TS pero los services/stores origen son JS (`frontend/src/**/*.js`, documentados en `ARCHITECTURE.md`: `http.js`, `authService`, `teacherService`, `reservaService`, stores `session`/`teachers`/`reservas`, `utils/formatSlot.js`). Principio de cambios mínimos: se copian como `.js` y Vite los acepta; solo se ajustan imports con alias `@` y `import.meta.env`. La migración a TS, si se quiere, será otra iteración.
- **Regla de capas estricta:** `pages/` y `components/` nunca importan `axios` ni `fetch` ni llaman a `/api` directamente; solo a `services/*` o `stores/*`. `services/*` solo hace HTTP y normaliza a `{ status, message }`; `stores/*` orquestan estado + persistencia `localStorage` (`session`). Se verificará por inspección (grep de `axios|fetch|/api` fuera de `services/`).
- **Configuración por `VITE_API_BASE_URL`:** mismo contrato que `frontend/.env.example` (`http://localhost:3000/api` por defecto) para reutilizar `http.js` sin cambios lógicos; el `.env.example` documenta el caso emulador. El backend debe escucharse en la IP/LAN correspondiente; no se cambia código del backend.
- **Tabla de reutilización final (base para `ARCHITECTURE.md`; verificada con hash: los 8 ficheros son byte-idénticos al origen):**

  | Fichero origen (`frontend/src/…`) | Destino (`frontend-ionic/src/…`) | Estado final | Motivo del cambio (si aplica) |
  |---|---|---|---|
  | `services/http.js` | `services/http.js` | Sin cambios | El origen ya leía `VITE_API_BASE_URL`; la explicación navegador/emulador vive en `.env.example` |
  | `services/authService.js` (`login`/`logout`) | `services/authService.js` | Sin cambios | Llama a `POST /auth/login` y delega en store `session`; sin UI aquí (login fuera de alcance). |
  | `services/teacherService.js` (`list`/`search`/`get`/`getSlots`/`create`/`update`/`remove`) | `services/teacherService.js` | Sin cambios | Endpoints `/profesores` estables; el 404 de `search` → lista vacía se conserva. |
  | `services/reservaService.js` (`list`/`create`/`cancel`) | `services/reservaService.js` | Sin cambios | Endpoints `/reservas` estables. |
  | `stores/session.js` (persistencia `localStorage`) | `stores/session.js` | Sin cambios | `user`/`token`/`isAuthenticated`, misma clave `app_profes_session`. |
  | `stores/teachers.js` (paginación 6, filtros, slots, CRUD optimista) | `stores/teachers.js` | Sin cambios | Se conserva íntegro aunque esta iteración no lo use ninguna pantalla. |
  | `stores/reservas.js` (enriquecido con nombre profesor + `formatSlotRange`) | `stores/reservas.js` | Sin cambios | Ídem; depende de `teacherService.getSlots` + `teachers` store. |
  | `utils/formatSlot.js` | `utils/formatSlot.js` | Sin cambios | Formato compacto `fecha hora-hora` reutilizado por `reservas`. |
  | `router/index.js` (web, `vue-router` + `requiresAuth` + query sync) | `router/index.ts` | Nuevo (no se porta) | Se parte de la plantilla Ionic (`@ionic/vue-router`, `/home`); guardias y query sync son de it. 17/18, fuera de alcance aquí. |
  | `views/*`, `components/*` (web, Element Plus) | `pages/HomePage.vue` | Nuevo (pantalla vacía) | La Home Ionic es solo comprobación de arranque; login/listado explícitamente fuera de alcance. |
  | — | `.env` / `.env.example` | Nuevo | Contrato de URL del backend con explicación navegador vs emulador. |
  | — | `README.md` (frontend-ionic) + `AGENTS.md` | Nuevo | Requisitos del SPEC (instalación, emulador, usuarios; contexto del agente). |

### 4. Riesgos o dudas

- **Carpeta `frontend-ionic/myApp` vs `/frontend-ionic`:** el SPEC exige el proyecto en `/frontend-ionic`, pero el scaffold actual vive en `/frontend-ionic/myApp`. Riesgo de incumplir el SPEC si se deja el anidado. Mitigación: aplanar en Paso 0. Duda a confirmar: ¿se acepta documentar `myApp/` como excepción o hay que aplanar sí o sí? Se asume aplanar.
- **`localhost` no vale en el emulador:** error típico (pantalla en blanco o `status: 0` "no se pudo conectar"). Mitigación: `.env.example` con `10.0.2.2` vs IP LAN, backend en `0.0.0.0`, firewall/puerto abierto, y TEST_PLAN manual que lo evidencie. `src/server.js` por defecto escucha en `localhost` según config; verificar sin modificar código (variable `HOST`/flag si existe, si no documentar limitación).
- **CORS:** el backend usa `cors` abierto (ver `README.md` limitaciones), así que el WebView del emulador no debería bloquearse; si aparece bloqueo, es por URL mal configurada, no por falta de cabeceras. No tocar backend.
- **Compatibilidad versiones:** plantilla Ionic 9 + `vue-router` v5 + `vite` 8 + `vitest` 5 (ver `frontend-ionic/myApp/package.json`) frente a SPA web con `vue-router` v4 + `vite` 5. Añadir `pinia@2` y `axios@1` no debería romper, pero hay que verificar `npm run dev` y `npm run build` tras instalar. Duda: fijar mismas versiones exactas que `frontend/package.json` (`pinia ^2.2.4`, `axios ^1.7.7`) para minimizar divergencias — se propone sí.
- **TS estricto (`vue-tsc`) vs JS porteado:** `npm run build` de la plantilla ejecuta `vue-tsc && vite build`, que puede quejarse de los `.js` sin tipos. Mitigación: si falla, importar con `// @ts-ignore` puntual o relajar solo lo necesario; no reescribir todo a TS en esta iteración. Alternativa: documentar `npm run dev` como criterio de "arranca" y dejar `build`/`cap` para el paso emulador.
- **Capacitor/Android SDK:** `ionic cap run android` exige Android Studio + SDK + dispositivo/emulador creado; si no está disponible en el equipo, el criterio "se puede abrir desde el emulador" no se podrá demostrar. Mitigación: dejar constancia en TEST_PLAN (navegador OK + build OK) y probar emulador donde haya SDK.
- **Seed con fechas diciembre 2026:** las franjas caducan pasada esa fecha (`README.md` lo advierte); para esta iteración basta (solo se necesita "suficientes profesores para paginación"), pero futuros listados mostrarán franjas pasadas. No regenerar seed aquí (fuera de alcance).
- **Archivo de contexto del agente:** no existe `AGENTS.md`/`MUSE.md` en la raíz (verificado: solo `ARCHITECTURE.md`, `AI_SUMMARY.md`, `PROJECT_SPEC.md`, `README.md`). Decisión pendiente menor: `AGENTS.md` en raíz vs `frontend-ionic/AGENTS.md`. Se propone raíz (visible para todo el repo) con sección específica Ionic; si el equipo usa otro nombre, renombrar sin coste.


## TEST_PLAN

### Pruebas manuales (API / HTTP)

> **Pasos para repetir la prueba manual:** backend en marcha desde raíz (`npm run seed` una vez, `npm run dev`, `http://localhost:3000`); app Ionic desde `frontend-ionic/` (`npm install`, `npm run dev` o `ionic serve`, abrir la URL que indique el CLI, p. ej. `http://localhost:8100`); para emulador, `ionic build` + `ionic cap run android` con el backend accesible en la IP configurada en `.env`. En cada caso anotar la columna "Resultado obtenido".

| Caso | Resultado esperado | Resultado obtenido |
|---|---|---|
| Proyecto creado con CLI Ionic plantilla blank Vue en `/frontend-ionic` | Existe `frontend-ionic/package.json` con `@ionic/vue` + `@ionic/vue-router`, `capacitor.config.ts` con `webDir: 'dist'`; no es copia de `frontend/` (sin Element Plus, sin `views/` web) | Correcto. Contenido de `myApp/` aplanado a `frontend-ionic/` (`@ionic/vue` 9 + `@ionic/vue-router` 9, `webDir: 'dist'`); sin Element Plus ni `views/` web. Resta borrar el resto `frontend-ionic\myApp\node_modules`, bloqueado por el dev server antiguo aún en ejecución (pararlo y borrar) |
| Stack Ionic Vue + router de Ionic + Pinia registrada | `src/main.ts` registra `IonicVue`, `router` (`@ionic/vue-router`) y `createPinia()`; la app monta sin errores en consola | Correcto. `main.ts` registra `IonicVue` + `createPinia()` + `router`; `npm run build` (`vue-tsc` + Vite) compila sin errores y el dev server sirve la app |
| Estructura de carpetas `pages/`, `components/`, `stores/`, `services/` | Existen `src/pages/`, `src/components/`, `src/stores/`, `src/services/` (más `src/utils/` por `formatSlot`); el router importa la Home desde `pages/`, no desde `views/` | Correcto. `pages/` (con `HomePage.vue` movida desde `views/`, carpeta `views/` eliminada), `components/`, `stores/`, `services/`, `utils/`; el router importa desde `pages/` |
| Regla de capas: pantallas/componentes no llaman a la API | `grep -r "axios\|fetch(\|/api" src/pages src/components` no devuelve llamadas HTTP directas; solo imports a `services/*` o `stores/*` | Correcto. Sin coincidencias en `pages/` ni `components/` (se retiró el fallback literal de la Home; la URL se lee solo de `VITE_API_BASE_URL`) |
| Tabla de reutilización services/stores | La iteración documenta por fichero (`http`, `authService`, `teacherService`, `reservaService`, `session`, `teachers`, `reservas`, `formatSlot`) qué está sin cambios, adaptado (motivo) o es nuevo | Correcto. Tabla final en PLAN §3: los 8 ficheros están sin cambios (hash idéntico al origen de `frontend/src/`) |
| `.env` ignorado + `.env.example` con explicación navegador/emulador | `git status` no muestra `.env`; `.env.example` define `VITE_API_BASE_URL` y explica navegador (`http://localhost:3000/api`) vs emulador Android (`http://10.0.2.2:3000/api` o IP LAN, `localhost` no vale) | Correcto. `git check-ignore` confirma `.env` ignorado; `.env.example` versionado con la tabla navegador/emulador |
| La app arranca en el navegador | Home visible en la URL del CLI, `<ion-page>` renderizada, sin errores en consola ni pantalla en blanco | Correcto. `npm run dev -- --port 5174` → `VITE ready`; `GET /` devuelve 200 con la entrada `/src/main.ts` |
| La app habla con el backend real (navegador) | Con backend levantado, `teacherService.list({ page: 1, limit: 5 })` (desde consola o chequeo temporal) devuelve `{ profesores, total }` y `GET /api/health` responde `{ status: "ok" }`; un backend apagado produce error normalizado `{ status: 0, message }`, no excepción cruda | Correcto (vía HTTP directa). Backend con `seed` + `node src/server.js`: `GET /api/health` → `ok`; `GET /api/profesores?page=1&limit=5` → `total=14`, 5 items; `GET /profesores/xxx` → 404 propagado |
| La app abre en el emulador Android contra el backend real | `ionic cap run android` abre la Home en el emulador sin pantalla en blanco; con `.env` apuntando a `10.0.2.2`/IP LAN hay conectividad al backend (mismo chequeo que en navegador) | Correcto. APK `app-debug.apk` instalado en `Medium_Phone_API_37.0` (`emulator-5554`) y Home renderizada ("La app arranca correctamente", `Backend: http://10.0.2.2:3000/api`, capturas por `screencap`); Chrome en el emulador devolvió `{"status":"ok","service":"app-profes-api"}` de `http://10.0.2.2:3000/api/health`. Incidencias del entorno (no de la app): JBR de Studio es Java 25 (se usó Temurin 21), `android.overridePathCheck=true` por la `á` de la ruta, y `cap run` falla al rearrancar adb ("device still authorizing") → despliegue manual con `adb install` + `am start` |
| Pantalla inicial vacía de comprobación | `pages/HomePage.vue` muestra solo título/texto de arranque (sin login, listado, formularios ni estilos propios) y ruta `/` → `/home` funciona | Correcto. Home con `<ion-page>`, título, texto de arranque y URL del backend en uso; ruta `/` → redirect `/home` (plantilla, sin cambios) |
| Datos de prueba: 2 usuarios + paginación | `npm run seed` deja usuario A `usuario.a@example.com / 123456` (con datos: 14 profesores, 1 reserva `res-a-1`) y usuario B `usuario.b@example.com / 123456` (sin datos); 14 profesores permiten probar `limit=5` → 3 páginas | Correcto. `npm run seed` verificado: 2 usuarios (`usuario.a@` y `usuario.b@`), 14 profesores, 1 reserva |
| README inicial de `frontend-ionic/` | Explica instalar (`npm install`), arrancar backend (`seed` + `dev`), arrancar app (`npm run dev`/`ionic serve`), abrir en emulador (`build` + `cap run android` + `.env` con IP) y qué usuarios de prueba usar | Correcto. `frontend-ionic/README.md` creado con esos apartados más la tabla de reutilización |
| Archivo de contexto para el agente | Existe `AGENTS.md` (raíz o `frontend-ionic/`) con stack, estructura y reglas: no implementar fuera del SPEC de la iteración y no tocar el backend sin avisar | Correcto. `AGENTS.md` creado en la raíz con stack, estructura y las 6 reglas de trabajo |
| Sin cambios en el backend | `git status/diff` no muestra cambios en `src/`, `data/seed.js` ni `tests/` del backend; `npm test` del backend sigue en verde | Correcto, con un ajuste de config avisado: `git diff -- src data tests frontend` vacío; `npm test` 11/11 suites (85 tests) en verde tras añadir `/frontend-ionic/` al `testPathIgnorePatterns` del jest raíz (los specs de plantilla `frontend-ionic/tests/` rompían la pasada) |


### Tests automáticos (vitest, jest)

> **Ejecución:** esta iteración no crea suite nueva (setup sin pantallas funcionales: login/listado fuera de alcance). Verificación automática mínima: `npm test` desde raíz (backend Jest, sin cambios) y `npm run build` desde `frontend-ionic/` (compilación Vite + `vue-tsc`). Si se portan los tests de `frontend/tests/` se ejecutan con `npx vitest run` desde `frontend-ionic/`.

- **Backend (Jest, sin cambios, regresión):**
  - `npm test` en verde (auth, usuarios, CRUD profesores, reservas, permisos 403, recorrido completo); garantiza que el setup Ionic no ha tocado el backend.
  - Verificado: 11/11 suites, 85/85 tests en verde (tras añadir `/frontend-ionic/` al `testPathIgnorePatterns` del jest raíz; los specs de plantilla `frontend-ionic/tests/unit|e2e` impedían la pasada).
- **Compilación Ionic (garantía de arranque):**
  - `npm run build` (`vue-tsc && vite build`) completa sin errores con Pinia + Axios añadidos y los `services/`/`stores/` porteados como `.js`.
  - Verificado: build OK (`dist/` generado) con pinia 2.x y axios 1.x; además dev server `npm run dev -- --port 5174` → `VITE ready` y `GET /` 200.
- **Capa porteada (solo si se copian los specs de `frontend/tests/` en esta iteración; si no, queda para iteraciones funcionales):**
  - **Cliente HTTP (`services/http.js`):** inyecta `Authorization: Bearer <token>` si hay token; omite cabecera sin token; normaliza errores HTTP a `{ status, message }` y errores de red a `{ status: 0, message }`.
  - **`authService`:** `login` válido retorna `{ token, user }` y actualiza `session`; `logout` deja `user`/`token` en `null`.
  - **`teacherService`:** `list({ page, limit })` envía query params y devuelve paginado; `search` sin coincidencias (404 backend) → `{ profesores: [], total: 0 }`; `get/create/update/remove` llaman a su método y URL.
  - **Stores Pinia:** `session` con estado inicial (`user: null`, `token: null`, `isAuthenticated: false`); `teachers` con (`items: []`, `total: 0`, `page: 1`, `loading: false`, `error: null`).




## AI_LOG

### Herramienta usada
- Herramienta: Opencode
- Modelo: Muse Spark 1.3
- Tipo: modelo en la nube

### Uso realizado

Se ejecutó el plan de la iteración: aplanado de `frontend-ionic/myApp/` a `frontend-ionic/`, instalación de `pinia@2` + `axios@1`, registro de Pinia en `src/main.ts`, router re-apuntado a `src/pages/` (`HomePage.vue` movida desde `views/` y simplificada a pantalla vacía con la URL del backend), porte byte-idéntico de 4 services + 3 stores + `formatSlot.js` desde `frontend/src/`, creación de `.env`/`.env.example` (con explicación navegador vs emulador), `frontend-ionic/README.md` y `AGENTS.md` en raíz, y ajuste de config del jest raíz (`testPathIgnorePatterns` + `/frontend-ionic/`) porque los specs de plantilla rompían `npm test`. Verificación: `npm run build` OK, dev server en `:5174` con `GET /` 200, backend en vivo (`/api/health` ok, `total=14` con `limit=5`, 404 propagado), `npm run seed` (2 usuarios, 14 profesores, 1 reserva) y `npm test` 11/11 suites y 85/85 tests en verde. Emulador Android no verificable en este equipo (sin SDK/`adb`).

### Prompt importante 1

Basandote en la spec de la iteración @iterations/21-Setup_frontend_ionic.md, quiero que hagas el plan siguiendo la informacion de @PROJECT_SPEC.md y @ARCHITECTURE.md. Actualizaremos esos dos archivos con el nuevo frontend cuando lo terminemos de implementar

### Resultado

Tengo todo el contexto necesario. Redacto el plan en la iteración 21 sin tocar todavía PROJECT_SPEC ni ARCHITECTURE.
Plan redactado en iterations/21-Setup_frontend_ionic.md (solo sección PLAN; PROJECT_SPEC.md y ARCHITECTURE.md quedan intactos hasta terminar la implementación).
Después la ia añade un resumen detallado del plan con todos los archvios tocados o modificados que estan establecidos en la seccion #PLAN.

### Decisión del estudiante

Se tomó la decision de descargar el emulador de android para windows "Android Emulator" en laversion rabbit 2 y se configuró debidamente creando un device android 17 con api 37.0 para hacer las pruebas con ese sistema android real

### Correcciones manuales

Hubo que configurar bastante la parte del emulador porque no conectaban bien con el backend y tenia muchos problemas al principio porque el emulador daba siempre "el buscador no responde". Se consiguió arreglar finalmente.

## COMMITS RELACIONADOS

commit 530d938 -->  21 añadido plan, testplan, implementacion del setup con ionic

