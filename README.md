# Plataforma de Profesores Particulares - API REST

API REST desarrollada con Node.js y Express para la gestión de búsqueda y reserva de clases particulares y reseñas de alumnos.

Este proyecto sigue la metodología **SDD (Specification-Driven Development)** de la asignatura Aplicaciones Distribuidas en Internet (ADI).

## Estructura del Proyecto

```text
├── ARCHITECTURE.md          # Decisiones de diseño y arquitectura
├── PROJECT_SPEC.md          # Especificación general del proyecto
├── AI_SUMMARY.md            # Registro global del uso de herramientas de IA
├── iterations/              # Especificación y planes de iteración
├── data/
│   ├── database.json        # Base de datos JSON
│   └── seed.js              # Script para poblar datos de prueba
├── src/                     # Backend API REST (Node.js + Express)
├── tests/                   # Pruebas backend (Jest + Supertest)
└── frontend/                # Frontend (Vue 3 + Vite + Pinia)
    ├── src/
    │   ├── components/      # Componentes de presentación
    │   ├── views/           # Pantallas
    │   ├── stores/          # Estado compartido con Pinia (session, teachers)
    │   ├── services/        # Capa de acceso al backend (http, auth, teachers)
    │   ├── App.vue          # Componente raíz
    │   └── main.js          # Punto de entrada con Pinia
    └── tests/               # Pruebas unitarias de frontend (Vitest)
```

## Requisitos

- Node.js (v18+)
- npm

## Instalación y Arranque

### 1. Backend (API REST)

```bash
# Instalar dependencias
npm install

# (Opcional) Poblar base de datos con datos de prueba
npm run seed

# Iniciar servidor en desarrollo (puerto 3000)
npm run dev
```

El backend estará disponible en `http://localhost:3000`.

### 2. Frontend (Vue 3)

```bash
cd frontend

# Instalar dependencias
npm install

# Iniciar servidor de desarrollo Vite (puerto 5173)
npm run dev
```

El frontend estará disponible en `http://localhost:5173`.

## Usuarios y Datos de Prueba

- **Base de datos con datos de prueba**: Al ejecutar `npm run seed` se generan al menos 14 profesores para probar paginación (`limit=5`) y disponibilidad horaria.
- **Usuario A (con reservas y datos asociados)**:
  - Email: `usuario.a@example.com`
  - Contraseña: `123456`
- **Usuario B (sin reservas ni datos asociados, para probar listados vacíos)**:
  - Email: `usuario.b@example.com`
  - Contraseña: `123456`

## Pruebas automatizadas

### Backend (Jest + Supertest)
```bash
npm test
```

### Frontend (Vitest)
```bash
cd frontend
npm test
```
