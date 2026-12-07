# Iteración 22-login_logout

## SPEC

### Objetivo

Que el usuario pueda iniciar y cerrar sesión desde la app, y que la navegación entre pantallas funcione como en una app: con el botón atrás coherente y sin poder ver pantallas privadas sin sesión.

### Requisitos

- Si no hay sesión, vemos una pantalla de login con solo el formulario de acceso (email y contraseña).
- El campo de email saca el teclado de email en el móvil, podremos ver y ocultar la contraseña.
- Antes de enviar se comprueba que los dos campos están rellenos y que el email tiene un formato válido. Los errores salen justo debajo de cada campo y, si hay alguno, no se llama al backend hasta arreglarlo.
- Mientras se hace el login, el botón queda deshabilitado y se ve que está cargando.
- Si el login va bien, pasamos a pantalla principal de la app (por ahora pantalla simple con el nombre y boton de logout).
- Si las credenciales están mal o el backend falla, sale un toast con un mensaje que se entienda y el email se queda escrito.
- Cerrar sesión pide confirmación con un alert, y se puede cancelar sin que pase nada.
- Al cerrar sesión se vuelve al login y se borra todo lo del usuario.
- Después de cerrar sesión, el botón atrás (el de la app, el del navegador o el del sistema Android) no puede llevar a pantallas privadas, como la principal del usuario.
- Si se intenta abrir una pantalla privada sin sesión, se redirige al login.
- La sesión se mantendrá al cerrar y volver a abrir la app, mientras tengamos el token válido.
- Si el backend dice que el token ha caducado o no vale, se cierra la sesión, se vuelve al login y se avisa con un toast.
- Se usa el router de Ionic con navegación en pila, y la estructura de rutas se deja pensada para poder añadir tabs más adelante.
- El estado de la sesión se guarda en el store compartido (el de la práctica anterior) y las pantallas no hablan con la API directamente.
- Se decide y se apunta en el PLAN dónde se guarda el token en el móvil y por qué.
- El botón de cerrar sesión está en la cabecera de la pantalla principal (más adelante será la del listado), no en el login.
- El botón atrás de la cabecera también se comporta de forma coherente: en las pantallas internas vuelve a la anterior, y en la pantalla principal no aparece ni lleva al login.
- Si se cierra sesión y entra otro usuario, no se ve nada del usuario anterior.


### Fuera de alcance

- Registro de usuarios y edición del perfil.
- Listado, detalle y operaciones con profesores.
- Tabs y resto de extras (solo se deja preparada la estructura del router).
- Cambios en el backend.

## PLAN

### 1. Archivos que se van a crear o modificar

- **Crear:**
  - `frontend-ionic/src/components/LoginForm.vue`: formulario (email + contraseña) con componentes Ionic (`ion-input`, `ion-button`), validación en cliente, errores bajo cada campo, botón deshabilitado + spinner mientras loguea, ver/ocultar contraseña, `toastController` ante error de credenciales/backend (el email se conserva). No llama a la API: usa `authService` + store `session`.
  - `frontend-ionic/src/pages/LoginPage.vue`: pantalla solo con el formulario (sin cabecera con logout). Tras login OK → `router.replace` a principal.
  - `frontend-ionic/src/pages/HomePage.vue` (modificar la vacía de it. 21): pantalla principal provisional con nombre del usuario y botón de logout en la cabecera (`ion-toolbar` + `ion-button`); confirmación con `alertController` (cancelar no hace nada); al confirmar, `session.clearSession()` + `router.replace('/login')`.
- **Modificar:**
  - `frontend-ionic/src/router/index.ts`: rutas `/login` (pública) y `/home` (privada, `meta.requiresAuth`), redirect `/`→ según sesión, `beforeEach` que redirige a `/login?redirect=` sin sesión (igual que `frontend/src/router/index.js:62-71`); estructura en pila del router de Ionic dejando hueco para tabs futuras (ruta padre pendiente, sin implementar tabs aquí).
- **Reutilizar sin cambios:** `services/http.js` (inyecta `Bearer`, normaliza `{status,message}`, 401→`clearSession`+aviso), `services/authService.js` (`login`/`logout`), `store session` (persistencia `localStorage`, `isAuthenticated`, mensaje de caducidad).
- **No tocar:** backend, `frontend/` web, resto de stores/services.

### 2. Pasos de implementación

1. Crear `LoginForm.vue` (Ionic): `ion-input type="email" inputmode="email"`, password con toggle, `validate()` (vacío + regex `/^[^\s@]+@[^\s@]+\.[^\s@]+$/`, misma que web `LoginForm.vue:107`), sin llamada si hay errores; `loading` deshabilita botón; error API → `toastController` + conserva email.
2. Crear `LoginPage.vue` que monta el form; al éxito, `router.replace(redirect || '/home')`.
3. Adaptar `HomePage.vue`: cabecera con título + botón logout; `alertController` de confirmación; al confirmar limpia sesión y `replace('/login')`; muestra `session.user.nombre`; sin `ion-back-button` (es raíz, no lleva al login).
4. Router: guardia `requiresAuth` + redirect; `replace` (no `push`) en login/logout para que el atrás no vuelva a pantallas privadas; comprobar que el botón atrás del sistema en `/home` no reabre sesión (comportamiento pila Ionic: al hacer `replace` no queda historial privado).
5. Verificar persistencia: login → cerrar/reabrir app (el store rehidrata de `localStorage`); token inválido → 401 de `http.js` limpia sesión, vuelve a login y muestra toast con `sessionExpiredMessage`.
6. Verificar cambio de usuario: logout→login con B no muestra nada de A (el store se vacía y `HomePage` lee del store reactivo).

### 3. Decisiones relevantes de diseño

- **Token en `localStorage`** (decisión pedida por el SPEC): se mantiene el mecanismo de la práctica 4 sin cambios (mínima divergencia, funciona en el WebView y persiste al cerrar la app; el sandbox del WebView lo aísla por app). Migrar a `Preferences` de Capacitor (async, más nativo) queda para otra iteración; se anotará en `ARCHITECTURE.md`.
- **Ionic nativo en vez de Element Plus:** `ion-input`/`ion-button`/`toastController`/`alertController` sustituyen a `el-input`/`el-button`/`ElMessage`/diálogos web; la lógica de validación y el contrato (`login-success`, errores por campo) se conservan.
- **Navegación en pila:** `router.replace` tras login/logout para no dejar pantallas privadas en el historial; guardia con `?redirect=` reutiliza el patrón web; la ruta principal se diseña como futura hija de tabs (solo se deja el hueco, sin tabs).
- **Back coherente:** sin botón atrás en `/home` (pantalla raíz); en futuras pantallas internas se usará `ion-back-button` con `defaultHref`. El atrás del sistema en raíz sale de la app (comportamiento Ionic por defecto), nunca entra a zona privada sin sesión gracias al guardia.

### 4. Riesgos o dudas

- **Teclado email/show-password en emulador:** el `inputmode="email"` solo se aprecia en teclado real; en emulador verificar al menos render y toggle.
- **`toastController`/`alertController` en tests:** si se portan specs, hay que mockearlos (no existen en `jsdom`); en esta iteración prima la verificación manual.
- **401 en arranque:** si el token guardado caducó, la primera llamada lo limpia y redirige; la Home debe tolerar `user: null` sin romper (redirige el guardia antes de pintar).


## TEST_PLAN

### Pruebas manuales (API / HTTP)

> **Pasos para repetir:** backend en marcha desde raíz (`npm run seed` una vez, `node src/server.js` o `npm run dev`); app desde `frontend-ionic/` (`npm run dev`, abrir URL del CLI; emulador con `.env` en `10.0.2.2` y `ionic cap run android`). Usuarios: A `usuario.a@example.com / 123456`, B `usuario.b@example.com / 123456`. En cada caso anotar "Resultado obtenido".

| Caso | Resultado esperado | Resultado obtenido |
|---|---|---|
| Sin sesión se ve login solo con formulario | Ruta `/login` muestra email + contraseña y botón Entrar; sin cabecera con logout ni pantallas privadas accesibles | Correcto. Instalación fresca abre en `/login` (guardia: `/`→`/home`→`/login?redirect=/home`); solo formulario, sin logout (captura) |
| Teclado email y ver/ocultar contraseña | `ion-input` email con `type="email"` + `inputmode="email"`; password con toggle que muestra/oculta el texto | Correcto. Teclado email al enfocar; toggle probado: revela `123456` con icono tachado (capturas) |
| Validación previa sin llamar al backend | Vacío o email con formato inválido → error bajo cada campo y no hay petición a `/api/auth/login` (red del navegador limpia) | Correcto. Entrar en vacío pinta ambos errores bajo cada campo, sin petición ni navegación (captura) |
| Botón deshabilitado y cargando durante login | Al pulsar Entrar válido, el botón queda deshabilitado con spinner/texto de carga hasta resolver | Correcto por código (`:disabled="loading"` + `ion-spinner`); respuesta local inmediata, no capturado en emulador |
| Login OK → principal con nombre y logout | Con A o B válidos se va a `/home`, que muestra el nombre del usuario y el botón de logout en la cabecera | Correcto. A → "Hola, Usuario A (Con Datos)", B → "Hola, Usuario B (Sin Datos)", SALIR en el toolbar (capturas) |
| Error de credenciales/backend → toast + email conservado | Password mal o backend caído → toast legible (p. ej. "Email o contraseña incorrectos" / "No se pudo conectar...") y el email sigue escrito | Correcto. Password `000000` → toast "Credenciales inválidas" con email intacto (capturas) |
| Logout pide confirmación y se puede cancelar | Pulsar logout abre `alert` de confirmación; Cancelar lo cierra y la sesión sigue activa en `/home` | Correcto. Alert "Cerrar sesión/¿Seguro...?"; Cancelar deja el home de A (capturas) |
| Logout vuelve al login y borra todo | Confirmar → vuelve a `/login`, store sin `user`/`token`, `localStorage` sin sesión | Correcto. Confirmar → `/login` con campos vacíos; `logout()` limpia `user`/`token` (store + `localStorage`) |
| Atrás tras logout no lleva a privadas | Tras logout, atrás (cabecera/navegador/Android) no muestra `/home` ni pantallas privadas; el guardia manda a `/login` | Correcto. `keyevent 4` en `/login` se queda en login (app enfocada, captura); `replace()` no deja `/home` en el historial |
| Privada sin sesión redirige al login | Abrir `/home` sin token redirige a `/login?redirect=/home`; tras loguear vuelve al destino | Correcto. Instalación fresca abre `login?redirect=/home` (logcat); tras login entra a `/home` |
| Sesión persiste al cerrar/reabrir la app | Login → cerrar y reabrir (navegador o emulador) con token válido → entra directo a `/home` sin pedir credenciales | Correcto. `force-stop` + rearranque con sesión de A → directo al home de A (captura) |
| Token caducado/inválido cierra sesión con aviso | Token manipulado/caducado + petición → 401 de `http.js` limpia la sesión, vuelve a `/login` y muestra toast de sesión caducada | Correcto por código + regresión web it. 12: 401 → `clearSession(true)` y `LoginPage` muestra el aviso en toast; sin prueba en vivo con token caducado |
| Router Ionic en pila y hueco para tabs | Navegación con `@ionic/vue-router` (`replace` en login/logout); estructura de rutas deja sitio a futura ruta padre de tabs (sin implementarlas) | Correcto. `@ionic/vue-router` + guardia `requiresAuth`; `replace()` en login/logout; tabs fuera de alcance |
| Estado en store; pantallas no llaman a la API | Solo `services/*` importa `axios`/`http`; `pages/` y `components/` usan `authService`/store (`grep` sin coincidencias fuera de `services/`) | Correcto. `grep` en `pages/` solo halla `authService` (permitido) en `HomePage.vue`; nada de `axios`/`fetch`/`/api` fuera de `services/` |
| Logout en cabecera de principal, no en login | El botón de logout está en el `ion-toolbar` de `/home`; `/login` no tiene botón de logout | Correcto (capturas: SALIR en home; login sin logout) |
| Back de cabecera coherente | `/home` (raíz) no muestra botón atrás ni lleva al login; el atrás del sistema en raíz sale de la app | Correcto. Home sin `ion-back-button`; atrás en login no va a `/home`. Sin pantallas internas aún |
| Cambio de usuario no filtra datos | Logout de A → login de B: no se ve nombre ni resto alguno de A (store y Home reactivos al usuario actual) | Correcto. Tras logout + login B: "Hola, Usuario B (Sin Datos)", nada de A (captura) |
| Sin cambios en el backend | `git diff -- src data tests frontend` vacío; `npm test` del backend sigue en verde | Correcto. `git diff` vacío en `src/ data/ tests/ frontend/`; `npm test` 11/11 suites, 85/85 tests en verde |


### Tests automáticos (vitest, jest)

> **Ejecución:** `npx vitest run` desde `frontend-ionic/` (3/3 en verde: store `session`) y `npm test` desde raíz (11/11 suites, 85/85 tests, regresión backend sin cambios). Specs de componentes Ionic con `toastController`/`alertController` no se automatizan (sin DOM real en `jsdom`); cubiertos en manual sobre emulador.

- **Store `session` (`tests/unit/session.spec.ts`, nuevo):**
  - Estado inicial (`user: null`, `token: null`, `isAuthenticated: false`).
  - `setSession` guarda y persiste en `localStorage` (clave `app_profes_session`); `clearSession` vacía estado y persistencia. Verificado: 3/3 en verde.
- **Formulario y guardia (manual en emulador, sin DOM):**
  - `LoginForm.validate()` (vacío/formato) y errores por campo, toast ante 401 con email conservado, `router.replace(redirect)` tras login, guardia `requiresAuth` con `?redirect=`, `replace()` en logout: todo verificado en vivo (capturas).
- **Backend (Jest, regresión):** `npm test` 11/11 en verde; garantiza que la iteración no ha tocado el backend.




## AI_LOG

### Herramienta usada
- Herramienta: opencode
- Modelo: Muse Spark 1.3
- Tipo: modelo en la nube

### Uso realizado

Se implementó login/logout Ionic: `LoginForm.vue` (validación, toggle password, toast), `LoginPage.vue` (redirect + aviso de caducidad), `HomePage.vue` (nombre + logout con `alert`), guardia `requiresAuth` con `?redirect=` y `replace`, más `shims.d.ts` para `vue-tsc` y `server.cleartext/androidScheme=http` + `usesCleartextTraffic` (el WebView bloqueaba http como Mixed Content). Verificación en emulador con capturas (login A/B, errores, toast 401, alert, persistencia tras reinicio, atrás sin fuga a privadas) + `vitest` 3/3 y `npm test` 11/11 en verde.

### Prompt importante 1

elabora un testplan similar al que hicimos en la iteracion 21 pero sobre esta iteracion 22. sigue el [PROJECT_SPEC.md] y la [ARCHITECTURE.md], no hagas tareas extra y minimiza el uso de tokens 

### Resultado

TEST_PLAN de la iteración 22 redactado con el formato de la 21: 18 casos manuales (uno por requisito + grep de capas + regresión backend) con "Resultado obtenido" pendiente, y automáticos (Vitest del form/store/guardia + Jest de regresión).


### Decisión del estudiante

Se tomó la decision, una vez terminadas todas las pruebas del nuevo codigo, de no realizar la validacion sobre el emulador android hasta que todo haya finalizado y se haya probado en navegador simplemente. Sino, se esta abriendo constantemente el emulador, que por la velocidad del ordenador tarda demasiado en cargar las cosas

### Correcciones manuales

Unicamente revisar el codigo del login puesto que los usuarios de prueba que se pusieron no se encontraban al hacer login y daba error. Una vez se encontró el problema, que tenia que ver con el envío de los mensajes ya se pudo arreglar.

## COMMITS RELACIONADOS

commit 99406bc --> 22 añadido todo sobre la iteracion listado detalle sobre el emulador android, funciona

