process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test_jwt_secret_12345';

const request = require('supertest');
const app = require('../src/app');
const { resetDB } = require('../src/config/db');
const TeacherModel = require('../src/models/teacherModel');

describe('TEST_PLAN Iteración 05 - Borrado de profesores', () => {
  let authToken;
  let testTeacher;

  beforeEach(async () => {
    resetDB();

    await request(app)
      .post('/api/auth/register')
      .send({
        email: 'admin_delete@test.com',
        password: 'password123',
        nombre: 'Admin User'
      });

    const resLogin = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'admin_delete@test.com',
        password: 'password123'
      });

    authToken = resLogin.body.token;

    testTeacher = TeacherModel.create({
      nombre: 'Profesor Para Borrar',
      apellido: 'Perez',
      tematica_imparte: 'Quimica',
      areas_ensenanza: ['Quimica'],
      nivel_educativo_imparte: 'Bachillerato',
      precio_hora: 25
    });

    TeacherModel.addAvailability({
      id_profesor: testTeacher.id,
      fecha_hora_inicio: '2026-10-30T10:00:00.000Z',
      fecha_hora_fin: '2026-10-30T12:00:00.000Z',
      disponible: true
    });
  });

  test('Caso 1: Borrado de profesor existente con token JWT (DELETE /api/profesores/:id) -> 200 OK', async () => {
    const res = await request(app)
      .delete(`/api/profesores/${testTeacher.id}`)
      .set('Authorization', `Bearer ${authToken}`);

    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty('message');
    expect(res.body.message).toMatch(/eliminado/i);
  });

  test('Caso 2: Borrado de profesor sin token JWT (DELETE /api/profesores/:id) -> 401 Unauthorized', async () => {
    const res = await request(app)
      .delete(`/api/profesores/${testTeacher.id}`);

    expect(res.statusCode).toBe(401);
    expect(res.body).toHaveProperty('error');
  });

  test('Caso 3: Borrado de profesor con token inválido (DELETE /api/profesores/:id) -> 401 Unauthorized', async () => {
    const res = await request(app)
      .delete(`/api/profesores/${testTeacher.id}`)
      .set('Authorization', 'Bearer token_invalido_xyz');

    expect(res.statusCode).toBe(401);
    expect(res.body).toHaveProperty('error');
  });

  test('Caso 4: Borrado de profesor inexistente (DELETE /api/profesores/:id_inexistente) -> 404 Not Found', async () => {
    const res = await request(app)
      .delete('/api/profesores/id-inexistente-12345')
      .set('Authorization', `Bearer ${authToken}`);

    expect(res.statusCode).toBe(404);
    expect(res.body).toHaveProperty('error');
    expect(res.body.error).toMatch(/no encontrado/i);
  });

  test('Caso 5: Consulta de profesor tras ser borrado (GET /api/profesores/:id) -> 404 Not Found', async () => {
    // 1. Borrar el profesor con token válido
    const resDelete = await request(app)
      .delete(`/api/profesores/${testTeacher.id}`)
      .set('Authorization', `Bearer ${authToken}`);
    expect(resDelete.statusCode).toBe(200);

    // 2. Comprobar que ya no es accesible por GET
    const resGet = await request(app)
      .get(`/api/profesores/${testTeacher.id}`);
    expect(resGet.statusCode).toBe(404);
    expect(resGet.body).toHaveProperty('error');

    // 3. Comprobar que sus horarios tampoco existen o están vacíos
    const resHorarios = await request(app)
      .get(`/api/profesores/${testTeacher.id}/horarios`);
    expect(resHorarios.statusCode).toBe(404);
  });
});
