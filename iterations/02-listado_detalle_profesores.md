# Iteración 02-listado_detalle_profesores

## SPEC

### Objetivo

Permitir el listado de los profesores y la consulta de sus detalles y datos. Poder llamar a GET para obtener los datos de los profesores, sus areás de enseñanza y sus horarios o las reseñas que les han puesto.

### Requisitos

-Listar todos los profesores con paginación.
-Devolver para cada profesor del listado: id, nombre, apellido y áreas de enseñanza principales.
-Permitir obtener el detalle completo de un profesor dado su id incluyendo sus áreas de enseñanza.
-Permitir obtener los horarios disponibles de un profesor.
-Permitir obtener las reseñas de un profesor.
-Si el profesor no existe, devolver 404.
-Si no hay profesores, devolver lista vacía (200).
Los endpoints de lectura son públicos (no requieren autenticación).

### Fuera de alcance

-Crear, editar o borrar profesores (se hará en una iteración posterior).
-Filtros de búsqueda (por área, precio, valoración, etc.).
-Crear, editar o borrar reseñas.
-Reservar horarios con un profesor.

## PLAN

### 1. Archivos que se van a crear o modificar


### 2. Pasos de implementación

### 3. Decisiones relevantes de diseño

### 4. Riesgos o dudas


## TEST_PLAN

### Pruebas manuales (API / HTTP)

### Tests automáticos (Jest + Supertest)


## AI_LOG
