# ARCHITECTURE

## Backend

- API REST con Node.js y Express
- La autenticación se hará con tokens JWT
- Validaciones con middlewares de Express
- Pruebas automatizadas con Jest y Supertest

## Frontend

- Todavía no decidido (fuera de alcance en esta práctica)

## Colecciones / Tablas

### usuarios
Campos:
- id
- password_hash
- nombre
- nivel_educativo
- preferencias

### profesores
Campos:
- id
- nombre
- biografia
- nivel_educativo_imparte
- temática_imparte
- precio_hora

### disponibilidad
Campos:
- id
- id_profesor
- fecha_hora_inicio
- fecha_hora_fin
- disponible

### reservas
Campos:
- id
- id_usuario
- id_profesor
- id_disponibilidad
- estado

### resenas
Campos:
- id
- id_reserva
- id_usuario
- id_profesor
- puntuacion
- comentario

## Rutas principales de la API REST

- /api/auth/register
- /api/auth/login
- /api/usuarios/:id
- /api/profesores
- /api/profesores/:id
- /api/reservas
- /api/reservas/:id
- /api/profesores/:profeid/resenas
- /api/profesores/:profeid/resenas/:resenaid

## Estructura de carpetas

- src/controllers: lógica de los endpoints
- src/middlewares: autenticación JWT y validaciones
- src/models: acceso a datos
- src/routes: definición de rutas HTTP
- tests/: pruebas automatizadas HTTP