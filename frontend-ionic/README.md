# App Profes — Frontend Ionic + Vue (iteración 21, setup)

App móvil con **Ionic Vue** que consume la API del backend (`src/` en la raíz del
repositorio). Proyecto **nuevo** creado con el CLI de Ionic a partir de la plantilla
`blank` con Vue; no es una copia del frontend web de la práctica 4 (`frontend/`).

> Alcance de esta iteración: solo entorno, estructura de carpetas, conexión al
> backend y pantalla inicial vacía de comprobación. Login, listado y demás
> pantallas funcionales quedan fuera (próximas iteraciones).

## Stack

- Ionic Vue (`@ionic/vue`), router de Ionic (`@ionic/vue-router`)
- Pinia (estado compartido, reutilizado de la práctica 4)
- Axios (cliente HTTP, reutilizado de la práctica 4)
- Capacitor (empaquetado Android)

## Estructura (`src/`)

```text
src/
├── pages/       # Pantallas (de momento solo HomePage.vue, vacía)
├── components/  # Componentes reutilizables (vacío en esta iteración)
├── stores/      # Estado Pinia: session, teachers, reservas
├── services/    # Acceso al backend: http, authService, teacherService, reservaService
├── utils/       # formatSlot.js (formato compacto "fecha hora-hora")
├── router/      # Router de Ionic (createRouter de @ionic/vue-router)
├── theme/       # Variables de tema Ionic (plantilla)
├── App.vue      # <ion-app><ion-router-outlet />
└── main.ts      # Registra IonicVue + Pinia + router
```

Regla de capas: **las pantallas y componentes nunca llaman a la API
directamente**; usan los servicios o los stores.

Servicios y stores reutilizados de `frontend/src/` con cambios mínimos
(detalle en `iterations/21-Setup_frontend_ionic.md`):

| Fichero | Estado | Motivo del cambio (si aplica) |
|---|---|---|
| `services/http.js` | Adaptado (mínimo) | Sin cambios lógicos; `baseURL` sigue saliendo de `VITE_API_BASE_URL` |
| `services/authService.js` | Sin cambios | `POST /auth/login`, delega en el store `session` |
| `services/teacherService.js` | Sin cambios | Endpoints `/profesores`; el 404 de `search` → `{ profesores: [], total: 0 }` |
| `services/reservaService.js` | Sin cambios | Endpoints `/reservas` |
| `stores/session.js` | Sin cambios | `user`/`token`/`isAuthenticated`, persistencia en `localStorage` |
| `stores/teachers.js` | Sin cambios | Listado/total/página, detalle, franjas, CRUD optimista |
| `stores/reservas.js` | Sin cambios | Enriquecido con nombre de profesor y fecha/hora |
| `utils/formatSlot.js` | Sin cambios | Formato compacto `fecha hora-hora` |
| `router/index.ts` | Nuevo | Plantilla Ionic (`@ionic/vue-router`, `/home`); sin guardias (fuera de alcance) |
| `pages/HomePage.vue` | Nuevo | Pantalla vacía de comprobación de arranque |
| `.env` / `.env.example` | Nuevo | URL del backend según navegador o emulador |
| `README.md`, `AGENTS.md` | Nuevo | Este fichero y contexto del agente |

## Requisitos previos

- Node.js v18+ y npm
- Backend: ver "Arrancar el backend" más abajo
- Emulador: Android Studio con un AVD creado (solo para probar en Android)

## Configuración (variables de entorno)

El fichero `.env` **no se sube a git**; solo se versiona `.env.example`.

```bash
cd frontend-ionic
copy .env.example .env   # Windows (cmd)
```

| Valor de `VITE_API_BASE_URL` | Cuándo usarlo |
|---|---|
| `http://localhost:3000/api` | Navegador (`ionic serve`) |
| `http://10.0.2.2:3000/api` | Emulador de Android (el `localhost` del emulador es el propio emulador) |
| `http://TU_IP_LAN:3000/api` | Alternativa si `10.0.2.2` no funciona en tu red |

Tras cambiar `.env`, reinicia el servidor de desarrollo.

## Arrancar el backend

Desde la **raíz** del repositorio:

```bash
npm install
npm run seed   # crea usuarios de prueba y 14 profesores (sobrescribe data/database.json)
npm run dev    # API en http://localhost:3000
```

Comprobación: `GET http://localhost:3000/api/health` → `{ "status": "ok", ... }`.

## Arrancar la app (navegador)

```bash
cd frontend-ionic
npm install
npm run dev    # o: ionic serve
```

Abrir la URL que indique el CLI. Debe verse la pantalla "La app arranca
correctamente" con la URL del backend en uso, sin errores en consola.

## Abrirla en el emulador de Android

1. En `frontend-ionic/.env`, poner la URL que corresponda al emulador
   (`http://10.0.2.2:3000/api` o la IP LAN del PC) y reiniciar `npm run dev`
   si estaba en marcha.
2. El backend debe ser accesible desde el emulador (escuchar en `0.0.0.0`,
   puerto permitido en el firewall).
3. Compilar y ejecutar:

```bash
cd frontend-ionic
ionic build
ionic cap run android   # la primera vez añade la plataforma con `npx cap add android`
```

La Home debe abrirse en el emulador hablando con el backend real.

## Usuarios de prueba (los crea `npm run seed`)

| Usuario | Email | Contraseña | Datos |
|---|---|---|---|
| A (con datos) | `usuario.a@example.com` | `123456` | Creador de los 14 profesores, 1 reserva confirmada |
| B (sin datos) | `usuario.b@example.com` | `123456` | Sin profesores ni reservas (estados vacíos, 403 en recursos ajenos) |

14 profesores (`prof-1` … `prof-14`): suficientes para probar paginación del
listado en iteraciones futuras (`limit=5` → 3 páginas).

## PWA y despliegue en producción (iteración 28)

La app es instalable como PWA: `vite-plugin-pwa` genera el manifest
(`public/icons/`, `display: standalone`, `start_url: /`) y un service worker
que precachea solo los estáticos (html/js/css/iconos) para arrancar sin
conexión. Los datos del backend **nunca** se cachean (solo red), así que sin
conexión se ve la banda "Sin conexión" y las pantallas muestran su error con
Reintentar; crear/editar/borrar/reservar/cancelar no se ejecutan sin conexión
ni pierden lo escrito (`services/http.js` rechaza con `status: 0`).

- **URL de despliegue (PWA):** `https://jaimeprofesapp.netlify.app`
- **URL del backend en producción:** `https://app-profes-api.onrender.com/api`
- **Variable de producción:** en el hosting de la PWA, `VITE_API_BASE_URL=https://app-profes-api.onrender.com/api` (HTTPS obligatorio). No se sube ningún `.env` a git.

Despliegue del frontend (Netlify):

0. Con el repo ya subido a GitHub, entra en [app.netlify.com](https://app.netlify.com)
   (cuenta gratuita; si es la primera vez, date de alta con GitHub) →
   **Add new site → Import an existing project → GitHub** → elige este repo.
   El import detecta el `netlify.toml` versionado de la raíz y precarga la
   configuración; verifícala:
1. Base directory: `frontend-ionic`; build command: `npm run build`; publish directory: `dist`.
2. Variable de entorno (**antes del primer deploy**):
   `VITE_API_BASE_URL=https://app-profes-api.onrender.com/api` (scope Builds;
   si la creas después, hay que redesplegar con *Clear cache and deploy site*).
3. El fallback SPA (`/* /index.html 200`) va en `public/_redirects` (y en el
   `netlify.toml`), así que recargar o abrir una URL directa no da 404.
4. Deja el acceso de visitantes en **público** (*Site configuration → Access
   control*); con Edge Access activado la URL responde 401 a quien no tenga
   cuenta de Netlify.

Despliegue del backend (sin cambios de código; ya escucha con CORS abierto en
`src/app.js`):

1. En [render.com](https://render.com) (cuenta gratuita con GitHub) →
   **New + → Blueprint** → selecciona este repo: Render lee el `render.yaml`
   versionado de la raíz y crea el servicio con build command
   `npm install && npm run seed` (sin el seed la BD nace vacía y no existiría
   el Usuario A) y start command `npm start`, con HTTPS automático. Si lo
   creas a mano (**New → Web Service**), usa esos mismos comandos con
   *Root Directory* vacío (la raíz del repo).
2. Recomendado: crea la variable `JWT_SECRET` con un valor aleatorio en el
   dashboard del servicio; sin ella, el backend usa el secreto por defecto
   del código, que es público en el repo.
3. Comprobar `GET https://app-profes-api.onrender.com/api/health` → `{ "status": "ok", ... }`.
4. Ojo: los datos viven en `data/database.json` (filesystem efímero del plan
   gratuito): se pierden al redesplegar/reiniciar y se vuelve al seed.

Nota: el registro del service worker solo actúa en el build de producción;
en desarrollo (`npm run dev`, puerto 5173) no hay SW que probar — para eso
hay que compilar y usar `npm run preview` (puerto 4173).

## Cómo probar la PWA (iteración 28)

### URLs

| Qué | URL |
|---|---|
| PWA desplegada (Netlify) | `https://jaimeprofesapp.netlify.app` |
| Manifest | `https://jaimeprofesapp.netlify.app/manifest.webmanifest` |
| Service worker | `https://jaimeprofesapp.netlify.app/sw.js` |
| Backend en producción (Render) | `https://app-profes-api.onrender.com/api` |
| Salud del backend | `https://app-profes-api.onrender.com/api/health` |
| Preview local (build de producción) | `http://localhost:4173` |
| Backend local | `http://localhost:3000/api` (emulador Android: `http://10.0.2.2:3000/api`) |

Usuarios para las pruebas: los de la tabla anterior (**A** con datos y **B**
sin datos, ambos `123456`); en producción son los mismos del seed.

### A. En producción (móvil real o Chrome del emulador)

1. Abre `https://jaimeprofesapp.netlify.app` e inicia sesión con el Usuario A.
   La primera petición puede tardar 30-60 s si el servicio gratuito de Render
   estaba dormido; es el arranque en frío, no un error.
2. Instálala: menú ⋮ de Chrome → **Install app** (en el emulador puede aparecer
   como *"Install and create shortcut"* → **Install** → *Add to home screen*).
   Debe quedar el icono **AP** en la pantalla de inicio y abrirse en pantalla
   completa, sin barra de direcciones.
3. Con la app instalada funcionando (listado, Mis reservas, detalle), activa el
   **modo avión** y vuelve a abrirla/recarga:
   - arranca igual (shell desde caché), **no** la pantalla de error del navegador;
   - se ve la banda roja **"Sin conexión"** arriba;
   - las pantallas que necesitan datos muestran su error de conexión con **Reintentar**, sin enseñar datos viejos;
   - crear/editar/borrar/reservar/cancelar avisan y **no pierden lo escrito**.
4. Desactiva el modo avión: la banda desaparece sola y **Reintentar** carga los datos.
5. Cierra sesión (**SALIR** + confirmar): el botón atrás no lleva a pantallas
   privadas, y si entra el Usuario B no ve las reservas del A.

### B. En local (con tu backend)

El service worker solo se registra en el build de producción (`npm run dev`
no sirve para esto):

```bash
# Terminal 1 — backend (desde la raíz del repo)
npm run seed && npm run dev        # http://localhost:3000

# Terminal 2 — frontend-ionic, build de producción + preview
npm run build
npm run preview                    # http://localhost:4173
```

1. Abre `http://localhost:4173`, entra con el Usuario A y recarga: la app debe
   seguir cargando (ya controlada por el SW).
2. DevTools → **Application**: el Manifest se detecta sin errores; en
   **Cache Storage** solo hay estáticos (`workbox-precache…`), **ninguna**
   respuesta de `/api`.
3. DevTools → **Network** → activa **Offline** y recarga: la app arranca, se
   ve la banda "Sin conexión" y las pantallas muestran error con Reintentar.
   Desactívalo y pulsa Reintentar: carga y la banda desaparece.

### C. En emulador Android (app de Capacitor)

1. En `frontend-ionic/.env`: `VITE_API_BASE_URL=http://10.0.2.2:3000/api`.
2. `npm run build && npx cap sync android`, compila e instala el APK
   (`npx cap run android` o `gradlew assembleDebug` + `adb install`).
3. Recorrido mínimo: login A → listado → Mis reservas → detalle de un profesor
   → atrás. Después, modo avión (`cmd connectivity airplane-mode enable` por
   adb, o el ajuste rápido del emulador): al relanzar aparece la banda
   "Sin conexión" (en el WebView sale por el fallo real de red, no por
   `navigator.onLine`) y el error con Reintentar; al desactivarlo y reintentar,
   el listado vuelve y la banda desaparece. Restaura `.env` a `localhost` al acabar.
4. Nota: en el emulador pueden aparecer diálogos *"System UI / myApp isn't
   responding"* en arranques en frío; pulsa **Wait** y espera unos segundos.

### Problemas frecuentes

- **El bundle desplegado apunta a `localhost:3000`:** falta la variable en
  Netlify o no se redesplegó tras crearla. Pon
  `VITE_API_BASE_URL=https://app-profes-api.onrender.com/api` (scope Builds) y
  haz *Deploys → Trigger deploy → Clear cache and deploy site*.
- **La URL de Netlify redirige a login de Netlify (401):** Edge Access
  activado; en *Site configuration → Access control* pon el acceso de
  visitantes en **público**.
- **Mixed content / errores CORS en consola:** la API debe ser la URL
  `https://…onrender.com/api` (nunca `http://…` desde la página desplegada).
- **Login A no existe en producción:** el build de Render no ejecutó el seed;
  usa el `render.yaml` versionado (`npm install && npm run seed`).
