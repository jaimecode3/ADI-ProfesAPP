process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test_jwt_secret_12345';

const request = require('supertest');
const app = require('../src/app');
const { resetDB } = require('../src/config/db');

describe('TEST_PLAN Iteración 01 - Verificación de casos del plan de pruebas', () => {
  beforeEach(() => {
    resetDB();
  });

  // Caso 1: Registro con datos válidos (POST /api/auth/register)
  test('Caso 1: Registro con datos válidos (POST /api/auth/register) -> Código 201 y objeto de usuario creado (sin password_hash)', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({
        email: 'alumno.testplan@ejemplo.com',
        password: 'password123',
        nombre: 'Carlos Estudiante',
        nivel_educativo: 'Bachillerato',
        preferencias: 'Física y Química'
      });

    expect(res.statusCode).toBe(201);
    expect(res.body).toHaveProperty('usuario');
    expect(res.body.usuario).toHaveProperty('id');
    expect(res.body.usuario.email).toBe('alumno.testplan@ejemplo.com');
    expect(res.body.usuario.nombre).toBe('Carlos Estudiante');
    expect(res.body.usuario.nivel_educativo).toBe('Bachillerato');
    expect(res.body.usuario.preferencias).toBe('Física y Química');
    expect(res.body.usuario).not.toHaveProperty('password_hash');
    expect(res.body.usuario).not.toHaveProperty('password');
  });

  // Caso 2: Registro con contraseña < 6 caracteres o email inválido
  describe('Caso 2: Registro con contraseña < 6 caracteres o email inválido -> Código 400 y mensaje de error descriptivo', () => {
    test('Caso 2a: Rechazo por contraseña < 6 caracteres', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({
          email: 'alumno2@ejemplo.com',
          password: '12345',
          nombre: 'Alumno Dos'
        });

      expect(res.statusCode).toBe(400);
      expect(res.body).toHaveProperty('error');
      expect(res.body.error).toMatch(/al menos 6 caracteres/i);
    });

    test('Caso 2b: Rechazo por email inválido', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({
          email: 'correo-sin-formato-valido',
          password: 'passwordValida',
          nombre: 'Alumno Tres'
        });

      expect(res.statusCode).toBe(400);
      expect(res.body).toHaveProperty('error');
      expect(res.body.error).toMatch(/email inválido/i);
    });
  });

  // Caso 3: Registro con email ya existente
  test('Caso 3: Registro con email ya existente -> Código 400 / 409 indicando que el email ya está en uso', async () => {
    // Primer registro
    await request(app)
      .post('/api/auth/register')
      .send({
        email: 'repetido@ejemplo.com',
        password: 'password123',
        nombre: 'Primer Usuario'
      });

    // Segundo registro con mismo email
    const res = await request(app)
      .post('/api/auth/register')
      .send({
        email: 'repetido@ejemplo.com',
        password: 'otraPasswordSegura',
        nombre: 'Segundo Usuario'
      });

    expect(res.statusCode).toBe(400);
    expect(res.body).toHaveProperty('error');
    expect(res.body.error).toMatch(/ya está registrado/i);
  });

  // Caso 4: Login con credenciales correctas (POST /api/auth/login)
  test('Caso 4: Login con credenciales correctas (POST /api/auth/login) -> Código 200 y respuesta con token JWT', async () => {
    await request(app)
      .post('/api/auth/register')
      .send({
        email: 'login.test@ejemplo.com',
        password: 'miPasswordSegura',
        nombre: 'Usuario Login'
      });

    const res = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'login.test@ejemplo.com',
        password: 'miPasswordSegura'
      });

    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty('token');
    expect(typeof res.body.token).toBe('string');
    expect(res.body.token.length).toBeGreaterThan(10);
    expect(res.body).toHaveProperty('usuario');
    expect(res.body.usuario.email).toBe('login.test@ejemplo.com');
    expect(res.body.usuario).not.toHaveProperty('password_hash');
  });

  // Caso 5: Login con contraseña incorrecta o email inexistente
  describe('Caso 5: Login con contraseña incorrecta o email inexistente -> Código 401 indicando credenciales inválidas', () => {
    beforeEach(async () => {
      await request(app)
        .post('/api/auth/register')
        .send({
          email: 'login.fallo@ejemplo.com',
          password: 'passwordOriginal',
          nombre: 'Usuario Fallo'
        });
    });

    test('Caso 5a: Contraseña incorrecta', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'login.fallo@ejemplo.com',
          password: 'passwordIncorrecta'
        });

      expect(res.statusCode).toBe(401);
      expect(res.body).toHaveProperty('error');
      expect(res.body.error).toMatch(/credenciales inválidas/i);
    });

    test('Caso 5b: Email inexistente', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'no.existe@ejemplo.com',
          password: 'passwordCualquiera'
        });

      expect(res.statusCode).toBe(401);
      expect(res.body).toHaveProperty('error');
      expect(res.body.error).toMatch(/credenciales inválidas/i);
    });
  });

  // Caso 6: Consulta de perfil (GET /api/usuarios/:id)
  test('Caso 6: Consulta de perfil (GET /api/usuarios/:id) -> Código 200 y datos públicos del perfil', async () => {
    const regRes = await request(app)
      .post('/api/auth/register')
      .send({
        email: 'consulta.perfil@ejemplo.com',
        password: 'password123',
        nombre: 'Usuario Consulta',
        nivel_educativo: 'Universidad',
        preferencias: 'Cálculo'
      });
    const userId = regRes.body.usuario.id;

    const res = await request(app).get(`/api/usuarios/${userId}`);

    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty('usuario');
    expect(res.body.usuario.id).toBe(userId);
    expect(res.body.usuario.email).toBe('consulta.perfil@ejemplo.com');
    expect(res.body.usuario.nombre).toBe('Usuario Consulta');
    expect(res.body.usuario.nivel_educativo).toBe('Universidad');
    expect(res.body.usuario.preferencias).toBe('Cálculo');
    expect(res.body.usuario).not.toHaveProperty('password_hash');
  });

  // Caso 7: Edición de perfil propio con JWT (PUT /api/usuarios/:id)
  test('Caso 7: Edición de perfil propio con JWT (PUT /api/usuarios/:id) -> Código 200 y campos actualizados correctamente', async () => {
    const regRes = await request(app)
      .post('/api/auth/register')
      .send({
        email: 'edicion.propia@ejemplo.com',
        password: 'password123',
        nombre: 'Nombre Original',
        nivel_educativo: 'Secundaria',
        preferencias: 'Inglés'
      });
    const userId = regRes.body.usuario.id;

    const loginRes = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'edicion.propia@ejemplo.com',
        password: 'password123'
      });
    const token = loginRes.body.token;

    const res = await request(app)
      .put(`/api/usuarios/${userId}`)
      .set('Authorization', `Bearer ${token}`)
      .send({
        nombre: 'Nombre Actualizado',
        nivel_educativo: 'Bachillerato',
        preferencias: 'Inglés Avanzado'
      });

    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty('usuario');
    expect(res.body.usuario.id).toBe(userId);
    expect(res.body.usuario.nombre).toBe('Nombre Actualizado');
    expect(res.body.usuario.nivel_educativo).toBe('Bachillerato');
    expect(res.body.usuario.preferencias).toBe('Inglés Avanzado');
    expect(res.body.usuario).not.toHaveProperty('password_hash');
  });

  // Caso 8: Intento de edición de perfil ajeno con JWT
  test('Caso 8: Intento de edición de perfil ajeno con JWT -> Código 403 indicando acción no permitida', async () => {
    // Usuario 1
    const reg1 = await request(app)
      .post('/api/auth/register')
      .send({
        email: 'victima@ejemplo.com',
        password: 'password123',
        nombre: 'Usuario Victima'
      });
    const user1Id = reg1.body.usuario.id;

    // Usuario 2
    await request(app)
      .post('/api/auth/register')
      .send({
        email: 'atacante@ejemplo.com',
        password: 'password456',
        nombre: 'Usuario Atacante'
      });
    const login2 = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'atacante@ejemplo.com',
        password: 'password456'
      });
    const user2Token = login2.body.token;

    // Usuario 2 intenta editar a Usuario 1
    const res = await request(app)
      .put(`/api/usuarios/${user1Id}`)
      .set('Authorization', `Bearer ${user2Token}`)
      .send({
        nombre: 'Nombre Modificado por Atacante'
      });

    expect(res.statusCode).toBe(403);
    expect(res.body).toHaveProperty('error');
    expect(res.body.error).toMatch(/no tienes permiso/i);
  });

  // Caso 9: Intento de edición de perfil sin token JWT
  test('Caso 9: Intento de edición de perfil sin token JWT -> Código 401 indicando token requerido o no provisto', async () => {
    const reg = await request(app)
      .post('/api/auth/register')
      .send({
        email: 'protegido@ejemplo.com',
        password: 'password123',
        nombre: 'Usuario Protegido'
      });
    const userId = reg.body.usuario.id;

    // Petición sin cabecera Authorization
    const res = await request(app)
      .put(`/api/usuarios/${userId}`)
      .send({
        nombre: 'Intento Sin Token'
      });

    expect(res.statusCode).toBe(401);
    expect(res.body).toHaveProperty('error');
    expect(res.body.error).toMatch(/token.*requerido|requiere.*token/i);
  });
});
