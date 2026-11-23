process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test_jwt_secret_12345';

const request = require('supertest');
const app = require('../src/app');
const { resetDB } = require('../src/config/db');

describe('Restricciones de acceso: solo el creador puede editar/borrar su profesor', () => {
  let tokenA, tokenB, userA, teacherId;

  beforeEach(async () => {
    resetDB();

    const regA = await request(app).post('/api/auth/register')
      .send({ email: 'creador@test.com', password: 'password123', nombre: 'Creador' });
    const regB = await request(app).post('/api/auth/register')
      .send({ email: 'ajeno@test.com', password: 'password123', nombre: 'Ajeno' });
    tokenA = regA.body.token || (await request(app).post('/api/auth/login')
      .send({ email: 'creador@test.com', password: 'password123' })).body.token;
    const loginB = await request(app).post('/api/auth/login')
      .send({ email: 'ajeno@test.com', password: 'password123' });
    tokenB = loginB.body.token;

    const created = await request(app).post('/api/profesores')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({
        nombre: 'Profesor Propio',
        tematica_imparte: 'Matematicas',
        areas_ensenanza: ['Matematicas'],
        nivel_educativo_imparte: 'ESO',
        precio_hora: 20
      });
    expect(created.statusCode).toBe(201);
    teacherId = created.body.profesor.id;
    expect(created.body.profesor.id_usuario).toBeTruthy();
    userA = created.body.profesor.id_usuario;
  });

  test('el creador edita su profesor (caso correcto) -> 200', async () => {
    const res = await request(app).put(`/api/profesores/${teacherId}`)
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ precio_hora: 25 });
    expect(res.statusCode).toBe(200);
    expect(res.body.profesor.precio_hora).toBe(25);
  });

  test('otro usuario edita profesor ajeno -> 403 y no se modifica', async () => {
    const res = await request(app).put(`/api/profesores/${teacherId}`)
      .set('Authorization', `Bearer ${tokenB}`)
      .send({ precio_hora: 99 });
    expect(res.statusCode).toBe(403);
    expect(res.body).toHaveProperty('error');

    const check = await request(app).get(`/api/profesores/${teacherId}`);
    expect(check.body.profesor.precio_hora).not.toBe(99);
  });

  test('otro usuario borra profesor ajeno -> 403 y el profesor sigue existiendo', async () => {
    const res = await request(app).delete(`/api/profesores/${teacherId}`)
      .set('Authorization', `Bearer ${tokenB}`);
    expect(res.statusCode).toBe(403);

    const check = await request(app).get(`/api/profesores/${teacherId}`);
    expect(check.statusCode).toBe(200);
  });

  test('el creador borra su profesor (caso correcto) -> 200', async () => {
    const res = await request(app).delete(`/api/profesores/${teacherId}`)
      .set('Authorization', `Bearer ${tokenA}`);
    expect(res.statusCode).toBe(200);

    const check = await request(app).get(`/api/profesores/${teacherId}`);
    expect(check.statusCode).toBe(404);
  });

  test('editar/borrar sin token -> 401', async () => {
    const putRes = await request(app).put(`/api/profesores/${teacherId}`).send({ precio_hora: 30 });
    expect(putRes.statusCode).toBe(401);

    const delRes = await request(app).delete(`/api/profesores/${teacherId}`);
    expect(delRes.statusCode).toBe(401);
  });

  test('el creador queda registrado como dueño (id_usuario)', async () => {
    const res = await request(app).get(`/api/profesores/${teacherId}`);
    expect(res.body.profesor.id_usuario).toBe(userA);
  });
});
