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

- **URL de despliegue (PWA):** `https://TU-SITIO.netlify.app` _(sustituir por la URL real tras desplegar; la app se instala desde ahí en el móvil)_
- **URL del backend en producción:** `https://TU-BACKEND.example.com/api` _(sustituir por la API desplegada en HTTPS; ver más abajo)_
- **Variable de producción:** en el hosting de la PWA, `VITE_API_BASE_URL=https://TU-BACKEND.example.com/api` (HTTPS obligatorio). No se sube ningún `.env` a git.

Despliegue del frontend (Netlify):

1. Base directory: `frontend-ionic`; build command: `npm run build`; publish directory: `dist`.
2. Variable de entorno: `VITE_API_BASE_URL=https://TU-BACKEND.example.com/api`.
3. El fallback SPA (`/* /index.html 200`) va en `public/_redirects`, así que recargar o abrir una URL directa no da 404.

Despliegue del backend (sin cambios de código; ya escucha con CORS abierto en
`src/app.js`):

1. En un hosting Node con HTTPS (p. ej. Render/Railway): start command `npm start` desde la raíz del repo.
2. Comprobar `GET https://TU-BACKEND.example.com/api/health` → `{ "status": "ok", ... }`.
3. Ojo: los datos viven en `data/database.json` (filesystem); si el hosting es efímero se pierden al reiniciar — montar volumen o re-ejecutar `npm run seed`.

Nota: el registro del service worker solo actúa en el build de producción;
en desarrollo (`npm run dev`) y en el emulador Android la app se comporta
igual que antes.
