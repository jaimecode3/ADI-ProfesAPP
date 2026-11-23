# Iteración 01-Setup_inicial

## SPEC

### Objetivo

Crear la estructura inicial del proyecto backend, establecer la conexión con la base de datos e implementar la autenticación y gestión de perfiles de usuarios (alumnos) mediante tokens JWT.

### Requisitos

-Inicializar el proyecto backend (Node/Express) con la estructura de carpetas definida en ARCHITECTURE.md.
-Configurar la conexión a la base de datos y crear la tabla/colección de usuarios.
-Implementar el registro de nuevos usuarios (alumnos) con validación de campos (email único, contraseña de al menos 6 caracteres).
-Implementar el inicio de sesión que devuelva un token JWT válido.
-Implementar un middleware de autenticación que proteja rutas mediante el token JWT.
-Implementar la visualización del perfil de usuario dado su id.
-Implementar la edición del perfil de usuario, con la restricción de que cada usuario solo puede editar el suyo propio.
-Las contraseñas deben almacenarse hasheadas (nunca en texto plano).
Todas las funcionalidades deben tener pruebas automatizadas.
No se debe escribir ningún archivo HTML/CSS de frontend.

### Fuera de alcance

-Recurso principal: Profesores (listado, detalle, creación, edición, borrado).
-Recursos secundarios: Reservas y Reseñas.
-Cualquier tipo de interfaz gráfica o frontend.
-Panel de gestión de profesores.
-Pagos, chat, notificaciones.


## PLAN

### 1. Archivos que se van a crear o modificar

- `package.json`: inicialización del proyecto con dependencias principales (`express`, `jsonwebtoken`, `bcryptjs`, `dotenv`) y de desarrollo (`jest`, `supertest`, `nodemon`).
- `.env.example` y `.env`: variables de entorno para configuración (puerto, clave secreta JWT, ruta/conexión a la base de datos).
- `src/app.js`: configuración de la aplicación Express, middlewares globales (`express.json`) y montaje de rutas.
- `src/server.js`: punto de entrada para arrancar el servidor HTTP en el puerto configurado.
- `src/config/db.js`: inicialización y conexión con la base de datos/almacén de datos.
- `src/models/userModel.js`: capa de acceso a datos para la entidad `usuarios` (id, email, password_hash, nombre, nivel_educativo, preferencias).
- `src/middlewares/authMiddleware.js`: middleware para verificar el token JWT de la cabecera `Authorization` y adjuntar el usuario decodificado a la petición.
- `src/middlewares/validationMiddleware.js`: middleware para validar campos obligatorios, formato de email y longitud mínima de contraseña (mínimo 6 caracteres).
- `src/controllers/authController.js`: controladores para registro (`register`) y login (`login`).
- `src/controllers/userController.js`: controladores para consultar perfil (`getProfile`) y editar perfil propio (`updateProfile`).
- `src/routes/authRoutes.js`: definición de endpoints `/api/auth/register` y `/api/auth/login`.
- `src/routes/userRoutes.js`: definición de endpoints para `/api/usuarios/:id` (GET y PUT).
- `tests/auth.test.js`: pruebas de integración con Jest y Supertest para registro y login.
- `tests/user.test.js`: pruebas de integración para consulta y modificación de perfiles (incluyendo restricción de edición de perfiles ajenos y sin token).

### 2. Pasos de implementación

1. **Configuración inicial del entorno**:
   - Inicializar `package.json` e instalar dependencias de producción y desarrollo.
   - Configurar scripts de ejecución (`npm start`, `npm run dev`) y de pruebas (`npm test`).
   - Crear variables de entorno en `.env` y plantilla en `.env.example`.
2. **Estructura base de la aplicación**:
   - Crear carpetas según `ARCHITECTURE.md`: `src/controllers`, `src/middlewares`, `src/models`, `src/routes`, `src/config`, `tests`.
   - Crear `src/app.js` desacoplado de `src/server.js` para facilitar la ejecución de pruebas HTTP con Supertest.
3. **Capa de datos (Modelo de Usuario)**:
   - Configurar la conexión a la base de datos en `src/config/db.js`.
   - Definir el modelo/almacén de `usuarios` con campos: `id`, `email`, `password_hash`, `nombre`, `nivel_educativo` y `preferencias`.
   - Asegurar unicidad por email y soporte de operaciones de búsqueda por ID/email, inserción y actualización.
4. **Seguridad y Middlewares**:
   - Implementar hashing y comparación de contraseñas con `bcryptjs`.
   - Implementar generación y verificación de JWT en `src/middlewares/authMiddleware.js`.
   - Implementar middleware de validación para entradas de registro y edición.
5. **Autenticación (Auth)**:
   - Implementar `authController.js` para registrar nuevos usuarios con contraseña hasheada y login devolviendo JWT.
   - Configurar rutas en `authRoutes.js` (`POST /api/auth/register`, `POST /api/auth/login`) y registrarlas en `src/app.js`.
6. **Gestión de Perfil de Usuario**:
   - Implementar `userController.js`:
     - `GET /api/usuarios/:id`: consultar información de perfil (excluyendo `password_hash`).
     - `PUT /api/usuarios/:id`: actualizar datos del perfil, verificando que el `id` del token coincida con el `id` solicitado (cada alumno solo puede editar su propio perfil).
   - Configurar rutas en `userRoutes.js` protegidas con el middleware de autenticación y registrarlas en `src/app.js`.
7. **Pruebas automatizadas**:
   - Escribir tests en `tests/auth.test.js` (registro exitoso, fallo por email duplicado, fallo por contraseña menor de 6 caracteres, login exitoso, login con credenciales erróneas).
   - Escribir tests en `tests/user.test.js` (acceso a perfil, modificación exitosa de perfil propio, bloqueo de modificación de perfil ajeno con código 403, acceso no autorizado sin token con código 401).

### 3. Decisiones relevantes de diseño

- **Separación de `app.js` y `server.js`**: `app.js` no invoca `app.listen()`, permitiendo que Jest/Supertest ejecuten pruebas sobre el servidor sin bloquear puertos.
- **Identificador de acceso (Email)**: Se añade explícitamente el campo `email` a la tabla/colección `usuarios` para soportar registro e inicio de sesión unívocos, garantizando compatibilidad con el requisito de unicidad y la arquitectura definida.
- **Protección de datos sensibles**: `password_hash` nunca se devuelve en las respuestas de la API (`GET` o `PUT`).
- **Control de acceso**: El middleware de autenticación inyecta `req.user` a partir del token JWT para que los controladores verifiquen la autoría antes de permitir modificaciones.

### 4. Riesgos o dudas

- **Motor de persistencia específico**: Se debe acordar el motor concreto de base de datos a utilizar (p. ej. SQLite mediante archivo local / SQLite en memoria, o MongoDB/Mongoose, etc.) para que no añada complejidad innecesaria de instalación en la máquina local o entorno de pruebas.
- **Permisos de visualización de perfil**: Definir si la lectura `GET /api/usuarios/:id` debe ser accesible a usuarios no autenticados o si requiere obligatoriamente token JWT (el requisito menciona gestión de perfiles mediante JWT, por lo que se recomienda protegerlo con token o definir qué campos son públicos).

## TEST_PLAN

### Pruebas manuales (API / HTTP)

> **Pasos para repetir la prueba manual:** levanta el backend (`npm run seed` y `npm run dev`, http://localhost:3000); registra un usuario en `POST /api/auth/register`, inicia sesión en `POST /api/auth/login`, pide `GET /api/usuarios` con el token y repite sin token para ver el 401.

| Caso | Resultado esperado | Resultado obtenido |
|---|---|---|
| Registro con datos válidos (`POST /api/auth/register`) | Código 201 y objeto de usuario creado (sin `password_hash`) | Código 201, id generado y password_hash excluido |
| Registro con contraseña < 6 caracteres o email inválido | Código 400 y mensaje de error descriptivo | Código 400 con mensaje de validación descriptivo |
| Registro con email ya existente | Código 400 / 409 indicando que el email ya está en uso | Código 400 indicando que el email ya está registrado |
| Login con credenciales correctas (`POST /api/auth/login`) | Código 200 y respuesta con token JWT | Código 200 y token JWT válido generado |
| Login con contraseña incorrecta o email inexistente | Código 401 indicando credenciales inválidas | Código 401 con mensaje de credenciales inválidas |
| Consulta de perfil (`GET /api/usuarios/:id`) | Código 200 y datos públicos del perfil | Código 200 con datos del usuario sin password_hash |
| Edición de perfil propio con JWT (`PUT /api/usuarios/:id`) | Código 200 y campos actualizados correctamente | Código 200 y perfil actualizado |
| Intento de edición de perfil ajeno con JWT | Código 403 indicando acción no permitida | Código 403 y bloqueo de acceso no autorizado |
| Intento de edición de perfil sin token JWT | Código 401 indicando token requerido o no provisto | Código 401 y solicitud de token Bearer |

### Tests automáticos (Jest + Supertest)

> **Ejecución:** `npx jest tests/auth.test.js tests/user.test.js tests/testPlanIteracion01.test.js --runInBand` (desde la raíz) · **Resultado verificado:** suite completa del backend: 85/85 en verde.

- `tests/auth.test.js`: comprueba registro exitoso, validaciones de email/contraseña y generación de JWT en login.
- `tests/user.test.js`: comprueba lectura de perfil, actualización autorizada de perfil propio y bloqueos de seguridad (401 sin token, 403 para usuarios distintos).

- `tests/testPlanIteracion01.test.js`: comprueba que todas las pruebas propuestas arriba se cumplan y se obtengan los resultados esperados.
- `tests/recorrido_completo.test.js`: recorrido E2E global con el backend real (registro, login, crear profesor, localizarlo en el listado, consultar su detalle, editarlo, eliminarlo y cerrar sesión con 401); datos y pasos en la cabecera del fichero. Resultado: 7/7 en verde.

## AI_LOG

### Herramienta usada

- Herramienta: Antigravity
- Modelo: Gemini 3.8 Flash
- Tipo: modelo en la nube

### Uso realizado

Se usó IA para:

- estructurar las secciones PLAN y TEST_PLAN de la iteración;
- generar el código completo de la API REST (`src/config/db.js`, `src/models/userModel.js`, middlewares de JWT y validación, controladores y rutas de auth y perfil);
- generar las pruebas de integración automatizadas (`tests/auth.test.js` y `tests/user.test.js`).

### Prompt importante 1

vayamos a la etapa CODE, crea siguiendo la info de la iteracion 1 y el proyecto general lo que se indica en la iteracion

### Resultado

La IA generó todo el código del backend estructurado por capas (`models`, `middlewares`, `controllers`, `routes`, `config`), implementando el hashing de contraseñas con bcryptjs, generación y verificación de JWT para rutas protegidas, la lógica de registro, login y gestión de perfil (GET y PUT con control de autoría), además de 14 tests con Jest y Supertest.

### Decisión del estudiante

Se aceptó la implementación completa del código, la separación de `app.js` y `server.js` para pruebas, y la función de saneamiento para no exponer nunca `password_hash`. Se comprobó que no se generara ningún archivo HTML/CSS de frontend.

### Correcciones manuales

En la fase de código se ajustaron las versiones de librerías en `package.json` para evitar conflictos de resolución y se configuró `.gitignore` para no versionar `node_modules/` ni datos locales.

## COMMITS RELACIONADOS

3516586 (HEAD -> master) Añadida toda la estructura inicial al proyecto, los test pasan limpiamente.

