# Iteración 12-login_logout

## SPEC

### Objetivo

Permitir que un usuario inicie y cierre sesión a la app y que la aplicación muestre si hay una sesión activa y quién es el usuario que está autenticado.

### Requisitos

- Tener un formulario de login con email y contraseña.
- Validar el formulario antes de enviarlo: ambos campos obligatorios y el email con formato válido.
- Los errores se muestran junto al campo correspondiente.
- Si las credenciales están bien el usuario queda autenticado y la interfaz pasa a mostrar su nombre o email.
- Si las credenciales dan error o el backend falla, muestra mensaje de error y deja introdcuir de neuvo.
- Mientras haya sesión iniciada, se muestra de forma visible quién es el usuario y un botón de cerrar sesión. Sin sesión, se muestra la opción de iniciar sesión.
- Al cerrar sesión, la interfaz se actualiza y deja de mostrar cualquier información privada del usuario.
- La información de la sesión se guarda en un único lugar compartido por toda la aplicación.
- La sesión se mantiene al recargar la página, mientras el token siga siendo válido.
- Si el token caduca o inválido, se cierra la sesión y se avisa al usuario.
- Se puede entrar a las partes públicas de la app sin iniciar sesión


### Fuera de alcance

- Registro de usuarios y edición del perfil.
- Listado, detalle y operaciones sobre profesores.
- Ocultar o desactivar acciones según permisos (iteración posterior).
- Router y biblioteca de componentes.
- Cambios en el backend.

## PLAN

### 1. Archivos que se van a crear o modificar

- **Modificar:**
  - `frontend/src/stores/session.js`: Añadir persistencia en `localStorage` (o `sessionStorage`) al iniciar/recargar y método para restaurar sesión o limpiar ante token inválido/expirado; manejar aviso de expiración (`sessionExpiredMessage`).
  - `frontend/src/services/http.js`: Interceptar respuestas `401` de peticiones autenticadas para limpiar la sesión en Pinia / almacenamiento local y activar el aviso de sesión caducada.
  - `frontend/src/App.vue`: Integrar barra superior de navegación/estado (Navbar) con información del usuario autenticado, botón de cerrar sesión o botón de iniciar sesión, y visualización de la vista principal o formulario de login según el estado.
- **Crear:**
  - `frontend/src/components/LoginForm.vue`: Formulario de login con campos email y contraseña, validación en cliente (requeridos y formato de email con regex) mostrando errores junto a cada campo, manejo de estados de carga, error devuelto por la API (credenciales incorrectas o servidor no disponible) y reintento.
  - `frontend/src/components/NavBar.vue`: Componente de cabecera que muestra si hay sesión activa, el nombre o email del usuario, botón "Cerrar sesión" y opción de "Iniciar sesión" si es anónimo.

### 2. Pasos de implementación

1. **Persistencia y gestión de sesión en `stores/session.js`:**
   - Inicializar estado leyendo token y usuario de `localStorage` si existen.
   - Guardar en `localStorage` al hacer `setSession` y borrar en `clearSession`.
   - Añadir acción o flag para gestionar avisos de expiración de sesión (`expiredMessage`).
2. **Manejo de expiración/401 en `services/http.js`:**
   - En el interceptor de respuesta, si la respuesta es `401` y había un token guardado, invocar `sessionStore.clearSession()` y notificar que la sesión ha expirado o no es válida.
3. **Componente `LoginForm.vue`:**
   - Crear formulario con `v-model` para email y password.
   - Validación reactiva previa al envío: email no vacío y formato válido, password no vacía; mapear errores específicos debajo de cada input sin invocar al backend si hay errores.
   - Invocar `authService.login(email, password)`. Capturar errores de credenciales (401) o de red (status 0) y mostrarlos de forma visible en el formulario para permitir reintentar.
4. **Componente `NavBar.vue` e integración en `App.vue`:**
   - Crear `NavBar.vue` consumiendo reactivamente `sessionStore` (muestra `user.nombre || user.email` y botón "Cerrar sesión" si `isAuthenticated`; enlace/botón "Iniciar sesión" si no lo está).
   - En `App.vue`, estructurar la interfaz: barra de navegación en la parte superior, alertas globales (ej. sesión caducada), formulario de login cuando el usuario no autenticado pulsa "Iniciar sesión", o zona de contenido público/bienvenida cuando está autenticado o navega como visitante (sin requerir router).

### 3. Decisiones relevantes de diseño

- **Sin Vue Router (conforme al alcance):** La alternancia entre vista pública y modal/panel de login se gestiona de forma reactiva en `App.vue` mediante una variable de estado local (`showLogin`), manteniendo el alcance simple y sin dependencias no requeridas.
- **Persistencia en `localStorage`:** Asegura que la sesión sobreviva a recargas del navegador sin intervención del usuario mientras el token sea válido.
- **Desacoplamiento de validación:** La validación de formato se realiza íntegramente en cliente antes de la llamada de red, ahorrando peticiones innecesarias al backend.

### 4. Riesgos o dudas

- **Formato del usuario devuelto por la API:** La API devuelve `{ token, usuario: { id, email, nombre, ... } }`. `authService` ya contempla `usuario || user`, garantizando compatibilidad.
- **Comprobación de expiración de JWT:** Se detectará mediante el error `401` devuelto por los endpoints protegidos en el cliente HTTP o al recargar si se añade decodificación básica del campo `exp` del payload.


## TEST_PLAN

### Pruebas manuales (UI / HTTP)

> **Pasos para repetir la prueba manual:** abre http://localhost:5173/login y prueba credenciales válidas (`usuario.a@example.com` / `123456`), contraseña errónea, formulario vacío y email mal formado; cierra sesión, recarga con F5 y repite con el backend apagado.

| Caso | Resultado esperado | Resultado obtenido |
|---|---|---|
| C1: Login con credenciales válidas (Usuario A: `usuario.a@example.com` / `123456`) | Usuario queda autenticado; la barra superior muestra su nombre o email y el botón "Cerrar sesión" | Correcto. Usuario queda autenticado, se sincroniza en store y `localStorage`, y `NavBar` muestra su nombre junto al botón "Cerrar sesión" |
| C2: Login con contraseña incorrecta | Muestra mensaje de error ("Credenciales inválidas" o similar), no autentica y permite reintentar | Correcto. La API rechaza con 401, se muestra la alerta en `LoginForm` y el formulario permanece activo para reintentar |
| C3: Envío con formulario vacío o campos incompletos | Errores de validación visibles junto a email y contraseña; no se realiza petición al backend | Correcto. La validación en cliente intercepta el envío, muestra mensajes bajo cada campo y bloquea la llamada HTTP |
| C4: Envío con email en formato inválido (ej: `usuarioinvalido`) | Muestra error específico de formato junto al email; no realiza petición al backend | Correcto. Se valida mediante regex en cliente mostrando el error sin disparar la petición |
| C5: Intento de login con el backend apagado / error de red | Muestra mensaje claro de error de conexión/servidor; el formulario permanece usable | Correcto. `http.js` captura error de conexión con status 0 y muestra mensaje claro al usuario |
| C6: Cerrar sesión con sesión activa | Se limpia la sesión, desaparecen datos privados y el nombre del usuario, y vuelve a mostrarse la opción de iniciar sesión | Correcto. `authService.logout()` vacía el store, elimina la clave en `localStorage` y la interfaz pasa a modo anónimo |
| C7: Recarga de la página (F5) con sesión activa | La sesión se restaura automáticamente desde almacenamiento local manteniendo al usuario autenticado | Correcto. Al inicializarse `sessionStore`, hidrata los datos desde `localStorage` manteniendo la sesión activa |
| C8: Recarga de la página tras haber cerrado sesión | La sesión permanece cerrada; el usuario continúa en estado anónimo | Correcto. Sin clave en `localStorage`, la app arranca en modo anónimo |
| C9: Token caducado o inválido devuelto por backend (401) | Se cierra la sesión en el store y se muestra aviso visual al usuario informando de que la sesión ha expirado | Correcto. El interceptor de `http.js` captura el 401 en peticiones protegidas, limpia la sesión y activa `sessionExpiredMessage` |
| C10: Navegación por áreas públicas sin iniciar sesión | La aplicación permite visualizar las secciones públicas sin forzar la autenticación | Correcto. El usuario anónimo accede al área pública de profesores y bienvenida sin bloqueos ni redirecciones forzadas |

### Tests automáticos (Vitest)

> **Ejecución:** `npm run test -- --run tests/login_logout.test.js` (desde `frontend/`) · **Resultado verificado:** suite completa del frontend: 86/86 en verde.

- **`frontend/tests/login_logout.test.js`**:
  - **Validaciones en cliente**:
    - Rechazar formulario vacío y mostrar errores obligatorios para email y password.
    - Rechazar formato inválido de email sin invocar `authService.login`.
  - **Store de Sesión y Persistencia**:
    - Guardar token y usuario en `localStorage` al autenticar.
    - Restaurar sesión desde `localStorage` al inicializar el store.
    - Limpiar `localStorage` y estado del store al ejecutar `clearSession`.
    - Registrar mensaje de sesión expirada al recibir token inválido o 401.
  - **Servicio y Cliente HTTP**:
    - Manejar respuesta de login fallido (401) normalizada a `{ status: 401, message }`.
    - Manejar caída de servidor (status 0).
    - Desconectar sesión ante 401 en petición protegida.
  - **Componentes (`NavBar` y `LoginForm`)**:
    - `NavBar` muestra botón "Iniciar sesión" cuando no hay sesión.
    - `NavBar` muestra nombre/email del usuario y botón "Cerrar sesión" cuando está autenticado.
    - `LoginForm` emite evento o invoca login correctamente tras validación exitosa.



## AI_LOG

### Herramienta usada
- Herramienta: Antigravity
- Modelo: Gemini 3.8 Flash
- Tipo: modelo en la nube

### Uso realizado

Se ha ejecutado el plan y testplan para crear las correspondientes pruebas, se han creado test unitarios aparte de implementar todo lo relacionado con el login, logout y manejo de sesiones según la sesión iniciada.

### Prompt importante 1

Teniendo en cuenta la spec de 12-login_logout.md  , quiero que hagas el plan, siguiendo el ARCHITECTURE.md y PROJECT_SPEC.md  No hagas tareas extra y minimiza el uso de tokens

### Resultado

El plan para la Iteración 12 (login_logout) ha sido redactado e integrado directamente en 12-login_logout.md, siguiendo estrictamente PROJECT_SPEC.md y ARCHITECTURE.md

### Decisión del estudiante

Se ha decidido acotar esta iteracion a toda la parte del login y logout, ademas de gestionar la parte de las sesiones, todo en la misma iteración. Esto con el fin de optimizar mejor el uso de tokens con la IA y agilizar el proceso.

### Correcciones manuales

No se han aplicado

## COMMITS RELACIONADOS

commit  e515c56 -->  12 login y logout y sesion mantenible, plan,testplan, implement y pruebas

