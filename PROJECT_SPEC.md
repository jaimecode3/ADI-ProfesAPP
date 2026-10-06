# PROJECT_SPEC - Plataforma de Profesores Particulares (API REST)

## Descripción del Proyecto
Queremos hacer una app para la gestión de búsqueda y reserva de clases particulares con profesores calificados, con alumnos que pueden escribir reseñas de cada clase impartida.

## Usuarios
- Usuario No Autenticado (Visitante): Puede explorar profesores, áreas y horarios disponibles.
- Usuario Autenticado (Alumno): Puede reservar clases, gestionar su perfil, consultar su historial y publicar reseñas.

## Recursos principales

Profesores, además de los usuarios alumnos de la aplicación.

## Recursos secundarios

Reservas (clases), Reseñas (valoraciones)

## Relación

Un profesor imparte varias áreas de enseñanza, en diferentes fechas. Un alumno puede crear muchas reservas(clases) con distintos profesores. Cada reserva finalizada puede tener una reseña del alumno.

## Funcionalidades principales

- Registro e inicio de sesión de usuarios (alumnos).
- Ver y editar el perfil del alumno.
- Listar profesores disponibles con filtros y paginación.
- Ver detalle de un profesor (horarios y reseñas).
- Reservar un horario con un profesor.
- Consultar historial de clases realizadas y pendientes.
- Crear, editar y borrar reseñas de profesores.

## Fuera de alcance

- Interfaz gráfica / Frontend (Todo).
- Panel de gestión para el perfil de profesor.
- Pasarela de pago real.
- Chat en tiempo real.
- Notificaciones.