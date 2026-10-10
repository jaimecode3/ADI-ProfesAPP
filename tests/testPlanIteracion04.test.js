process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test_jwt_secret_12345';

const request = require('supertest');
const app = require('../src/app');
const { resetDB } = require('../src/config/db');
const TeacherModel = require('../src/models/teacherModel');

describe('TEST_PLAN Iteración 04 - Crear y editar profesores', () => {
  let authToken;

  beforeEach(async () => {
    resetDB();

    await request(app)
      .post('/api/auth/register')
      .send({
        email: 'admin@test.com',
        password: 'password123',
        nombre: 'Admin User'
      });

    const resLogin = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'admin@test.com',
        password: 'password123'
      });

    authToken = resLogin.body.token;
  });

  test('Caso 1: Creación de profesor con token JWT (POST /api/profesores) -> 201 Created', async () => {
    const res = await request(app)
      .post('/api/profesores')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        nombre: 'Carlos',
        apellido: 'Santana',
        biografia: 'Profesor experto en física cuántica',
        nivel_educativo_imparte: 'Universidad',
        tematica_imparte: 'Fisica',
        areas_ensenanza: ['Fisica', 'Mecanica'],
        precio_hora: 35,
        horarios: [
          {
            fecha_hora_inicio: '2026-10-25T09:00:00.000Z',
            fecha_hora_fin: '2026-10-25T11:00:00.000Z'
          }
        ]
      });

    expect(res.statusCode).toBe(201);
    expect(res.body).toHaveProperty('profesor');
    expect(res.body.profesor.nombre).toBe('Carlos');
    expect(res.body.profesor.precio_hora).toBe(35);
    expect(res.body.profesor).toHaveProperty('id');
  });

  test('Caso 2: Creación de profesor sin token JWT (POST /api/profesores) -> 401 Unauthorized', async () => {
    const res = await request(app)
      .post('/api/profesores')
      .send({
        nombre: 'Carlos',
        tematica_imparte: 'Fisica'
      });

    expect(res.statusCode).toBe(401);
    expect(res.body).toHaveProperty('error');
  });

  test('Caso 3: Creación con datos inválidos o campos vacíos (POST /api/profesores) -> 400 Bad Request', async () => {
    const resSinNombre = await request(app)
      .post('/api/profesores')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        nombre: '',
        tematica_imparte: 'Matematicas'
      });
    expect(resSinNombre.statusCode).toBe(400);

    const resSinArea = await request(app)
      .post('/api/profesores')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        nombre: 'Lucía'
      });
    expect(resSinArea.statusCode).toBe(400);
  });

  test('Caso 4: Creación con horarios incoherentes (inicio >= fin) -> 400 Bad Request', async () => {
    const res = await request(app)
      .post('/api/profesores')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        nombre: 'Marta',
        tematica_imparte: 'Química',
        horarios: [
          {
            fecha_hora_inicio: '2026-10-25T12:00:00.000Z',
            fecha_hora_fin: '2026-10-25T10:00:00.000Z'
          }
        ]
      });

    expect(res.statusCode).toBe(400);
    expect(res.body).toHaveProperty('error');
  });

  test('Caso 5: Modificación de profesor existente con token JWT (PUT /api/profesores/:id) -> 200 OK', async () => {
    const teacher = TeacherModel.create({
      nombre: 'Pedro',
      apellido: 'Ruiz',
      tematica_imparte: 'Historia',
      areas_ensenanza: ['Historia'],
      precio_hora: 15
    });

    const res = await request(app)
      .put(`/api/profesores/${teacher.id}`)
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        nombre: 'Pedro Antonio',
        precio_hora: 22,
        biografia: 'Historiador actualizado'
      });

    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty('profesor');
    expect(res.body.profesor.nombre).toBe('Pedro Antonio');
    expect(res.body.profesor.precio_hora).toBe(22);
    expect(res.body.profesor.biografia).toBe('Historiador actualizado');
  });

  test('Caso 6: Modificación de profesor sin token JWT (PUT /api/profesores/:id) -> 401 Unauthorized', async () => {
    const teacher = TeacherModel.create({
      nombre: 'Pedro',
      tematica_imparte: 'Historia'
    });

    const res = await request(app)
      .put(`/api/profesores/${teacher.id}`)
      .send({
        nombre: 'Pedro Modificado'
      });

    expect(res.statusCode).toBe(401);
    expect(res.body).toHaveProperty('error');
  });

  test('Caso 7: Modificación de profesor inexistente (PUT /api/profesores/id_inexistente) -> 404 Not Found', async () => {
    const res = await request(app)
      .put('/api/profesores/id-no-existente-12345')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        nombre: 'Nombre Cualquiera'
      });

    expect(res.statusCode).toBe(404);
    expect(res.body).toHaveProperty('error');
  });

  test('Caso 8: Modificación con datos o campos vacíos inválidos -> 400 Bad Request', async () => {
    const teacher = TeacherModel.create({
      nombre: 'Pedro',
      tematica_imparte: 'Historia'
    });

    const res = await request(app)
      .put(`/api/profesores/${teacher.id}`)
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        nombre: '',
        precio_hora: -50
      });

    expect(res.statusCode).toBe(400);
    expect(res.body).toHaveProperty('error');
  });
});
