# Plataforma de Profesores Particulares - API REST

API REST desarrollada con Node.js y Express para la gestión de búsqueda y reserva de clases particulares y reseñas de alumnos.

Este proyecto sigue la metodología **SDD (Specification-Driven Development)** de la asignatura Aplicaciones Distribuidas en Internet (ADI).

## Estructura del Proyecto

```text
├── ARCHITECTURE.md          # Decisiones de diseño y arquitectura
├── PROJECT_SPEC.md          # Especificación general del proyecto
├── AI_SUMMARY.md            # Registro global del uso de herramientas de IA
├── iterations/
│   └── 01-Setup_inicial.md  # Especificación, plan, test plan y log de la iteración 1
├── src/
│   ├── app.js               # Configuración de la aplicación Express
│   ├── server.js            # Punto de entrada del servidor
│   ├── config/              # Conexión y almacenamiento de base de datos
│   ├── controllers/         # Controladores de negocio (auth, usuarios)
│   ├── middlewares/         # Middlewares de JWT y validación
│   ├── models/              # Modelos de datos
│   └── routes/              # Definición de rutas HTTP
└── tests/                   # Pruebas automatizadas con Jest y Supertest
```

## Requisitos

- Node.js (v18+)
- npm

## Instalación

```bash
npm install
```

## Ejecución

Para iniciar el servidor en modo producción:
```bash
npm start
```

Para iniciar el servidor en modo desarrollo:
```bash
npm run dev
```

El servidor estará escuchando en `http://localhost:3000`.

## Pruebas automatizadas

Para ejecutar la suite de pruebas unitarias y de integración:
```bash
npm test
```
