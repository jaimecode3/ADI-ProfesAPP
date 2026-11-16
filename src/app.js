const express = require('express');
const cors = require('cors');
const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const teacherRoutes = require('./routes/teacherRoutes');

const reservaRoutes = require('./routes/reservaRoutes');

const app = express();

// Middlewares globales
app.use(cors());
app.use(express.json());

// Endpoint base para comprobación de estado
app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'ok', service: 'app-profes-api' });
});

// Rutas principales
app.use('/api/auth', authRoutes);
app.use('/api/usuarios', userRoutes);
app.use('/api/profesores', teacherRoutes);
app.use('/api/reservas', reservaRoutes);

// Manejador de rutas no encontradas (404)
app.use((req, res) => {
  res.status(404).json({ error: 'Ruta no encontrada' });
});

// Manejador centralizado de errores (500)
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Error interno del servidor' });
});

module.exports = app;
