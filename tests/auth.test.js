process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test_jwt_secret_12345';

const request = require('supertest');
const app = require('../src/app');
const { resetDB } = require('../src/config/db');

describe('Autenticación y Registro de Usuarios (POST /api/auth)', () => {
  beforeEach(() => {
    resetDB();
  });

  describe('POST /api/auth/register', () => {
    it('debe registrar un nuevo usuario con datos válidos y no exponer el password_hash', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({
          email: 'alumno@ejemplo.com',
          password: 'password123',
          nombre: 'Juan Perez',
          nivel_educativo: 'Bachillerato',
          preferencias: 'Matemáticas y Física'
        });

      expect(res.statusCode).toBe(201);
      expect(res.body).toHaveProperty('usuario');
      expect(res.body.usuario).toHaveProperty('id');
      expect(res.body.usuario.email).toBe('alumno@ejemplo.com');
      expect(res.body.usuario.nombre).toBe('Juan Perez');
      expect(res.body.usuario).not.toHaveProperty('password_hash');
      expect(res.body.usuario).not.toHaveProperty('password');
    });

    it('debe rechazar el registro con email inválido', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({
          email: 'correo-invalido',
          password: 'password123',
          nombre: 'Juan Perez'
        });

      expect(res.statusCode).toBe(400);
      expect(res.body).toHaveProperty('error');
    });

    it('debe rechazar el registro con contraseña menor de 6 caracteres', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({
          email: 'alumno2@ejemplo.com',
          password: '12345',
          nombre: 'Juan Perez'
        });

      expect(res.statusCode).toBe(400);
      expect(res.body.error).toMatch(/al menos 6 caracteres/i);
    });

    it('debe rechazar el registro si el email ya existe', async () => {
      await request(app)
        .post('/api/auth/register')
        .send({
          email: 'duplicado@ejemplo.com',
          password: 'password123',
          nombre: 'Usuario Uno'
        });

      const res = await request(app)
        .post('/api/auth/register')
        .send({
          email: 'duplicado@ejemplo.com',
          password: 'otraPassword',
          nombre: 'Usuario Dos'
        });

      expect(res.statusCode).toBe(400);
      expect(res.body.error).toMatch(/ya está registrado/i);
    });
  });

  describe('POST /api/auth/login', () => {
    beforeEach(async () => {
      await request(app)
        .post('/api/auth/register')
        .send({
          email: 'login@ejemplo.com',
          password: 'passwordSegura',
          nombre: 'Ana Alumna'
        });
    });

    it('debe iniciar sesión con credenciales correctas y devolver token JWT', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'login@ejemplo.com',
          password: 'passwordSegura'
        });

      expect(res.statusCode).toBe(200);
      expect(res.body).toHaveProperty('token');
      expect(res.body).toHaveProperty('usuario');
      expect(res.body.usuario.email).toBe('login@ejemplo.com');
      expect(res.body.usuario).not.toHaveProperty('password_hash');
    });

    it('debe rechazar login con contraseña errónea', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'login@ejemplo.com',
          password: 'passwordIncorrecta'
        });

      expect(res.statusCode).toBe(401);
      expect(res.body.error).toMatch(/credenciales inválidas/i);
    });

    it('debe rechazar login si el email no existe', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'noexiste@ejemplo.com',
          password: 'cualquierPassword'
        });

      expect(res.statusCode).toBe(401);
      expect(res.body.error).toMatch(/credenciales inválidas/i);
    });
  });
});
