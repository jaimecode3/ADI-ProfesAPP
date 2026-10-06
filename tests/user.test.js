process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test_jwt_secret_12345';

const request = require('supertest');
const app = require('../src/app');
const { resetDB } = require('../src/config/db');

describe('Gestión de Perfil de Usuarios (GET y PUT /api/usuarios/:id)', () => {
  let user1Token;
  let user1Id;
  let user2Token;
  let user2Id;

  beforeEach(async () => {
    resetDB();

    // Crear usuario 1 y obtener su token
    const resReg1 = await request(app)
      .post('/api/auth/register')
      .send({
        email: 'user1@test.com',
        password: 'password123',
        nombre: 'Usuario Uno',
        nivel_educativo: 'Secundaria',
        preferencias: 'Inglés'
      });
    user1Id = resReg1.body.usuario.id;

    const resLog1 = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'user1@test.com',
        password: 'password123'
      });
    user1Token = resLog1.body.token;

    // Crear usuario 2 y obtener su token
    const resReg2 = await request(app)
      .post('/api/auth/register')
      .send({
        email: 'user2@test.com',
        password: 'password456',
        nombre: 'Usuario Dos',
        nivel_educativo: 'Universidad',
        preferencias: 'Programación'
      });
    user2Id = resReg2.body.usuario.id;

    const resLog2 = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'user2@test.com',
        password: 'password456'
      });
    user2Token = resLog2.body.token;
  });

  describe('GET /api/usuarios/:id', () => {
    it('debe devolver la información del perfil del usuario sin el hash de la contraseña', async () => {
      const res = await request(app).get(`/api/usuarios/${user1Id}`);

      expect(res.statusCode).toBe(200);
      expect(res.body).toHaveProperty('usuario');
      expect(res.body.usuario.id).toBe(user1Id);
      expect(res.body.usuario.email).toBe('user1@test.com');
      expect(res.body.usuario.nombre).toBe('Usuario Uno');
      expect(res.body.usuario).not.toHaveProperty('password_hash');
    });

    it('debe devolver 404 si el usuario no existe', async () => {
      const res = await request(app).get('/api/usuarios/id-inexistente-12345');

      expect(res.statusCode).toBe(404);
      expect(res.body).toHaveProperty('error');
    });
  });

  describe('PUT /api/usuarios/:id', () => {
    it('debe permitir al usuario actualizar su propio perfil con un token válido', async () => {
      const res = await request(app)
        .put(`/api/usuarios/${user1Id}`)
        .set('Authorization', `Bearer ${user1Token}`)
        .send({
          nombre: 'Usuario Uno Actualizado',
          nivel_educativo: 'Bachillerato',
          preferencias: 'Química'
        });

      expect(res.statusCode).toBe(200);
      expect(res.body).toHaveProperty('usuario');
      expect(res.body.usuario.nombre).toBe('Usuario Uno Actualizado');
      expect(res.body.usuario.nivel_educativo).toBe('Bachillerato');
      expect(res.body.usuario.preferencias).toBe('Química');
      expect(res.body.usuario).not.toHaveProperty('password_hash');
    });

    it('debe rechazar la actualización sin cabecera Authorization (401)', async () => {
      const res = await request(app)
        .put(`/api/usuarios/${user1Id}`)
        .send({
          nombre: 'Hack'
        });

      expect(res.statusCode).toBe(401);
      expect(res.body.error).toMatch(/token/i);
    });

    it('debe rechazar la actualización con token inválido (401)', async () => {
      const res = await request(app)
        .put(`/api/usuarios/${user1Id}`)
        .set('Authorization', 'Bearer token_invalido_xyz')
        .send({
          nombre: 'Hack'
        });

      expect(res.statusCode).toBe(401);
      expect(res.body.error).toMatch(/inválido/i);
    });

    it('debe prohibir a un usuario modificar el perfil de otro usuario (403)', async () => {
      const res = await request(app)
        .put(`/api/usuarios/${user1Id}`)
        .set('Authorization', `Bearer ${user2Token}`)
        .send({
          nombre: 'Intento de cambio ilegítimo'
        });

      expect(res.statusCode).toBe(403);
      expect(res.body.error).toMatch(/no tienes permiso/i);
    });

    it('debe rechazar actualización con nombre vacío (400)', async () => {
      const res = await request(app)
        .put(`/api/usuarios/${user1Id}`)
        .set('Authorization', `Bearer ${user1Token}`)
        .send({
          nombre: '   '
        });

      expect(res.statusCode).toBe(400);
      expect(res.body.error).toMatch(/nombre no puede estar vacío/i);
    });
  });
});
