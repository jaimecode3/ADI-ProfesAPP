process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test_jwt_secret_12345';

const request = require('supertest');
const app = require('../src/app');
const { resetDB } = require('../src/config/db');
const TeacherModel = require('../src/models/teacherModel');

describe('TEST_PLAN Iteración 06 - Crear y listar reservas', () => {
  let authToken;
  let testTeacher;
  let testSlot;

  beforeEach(async () => {
    resetDB();

    await request(app)
      .post('/api/auth/register')
      .send({ email: 'alumno@test.com', password: 'password123', nombre: 'Alumno Test' });

    const resLogin = await request(app)
      .post('/api/auth/login')
      .send({ email: 'alumno@test.com', password: 'password123' });

    authToken = resLogin.body.token;

    testTeacher = TeacherModel.create({
      nombre: 'Profesor Reservas',
      apellido: 'Lopez',
      tematica_imparte: 'Matematicas',
      areas_ensenanza: ['Matematicas'],
      nivel_educativo_imparte: 'ESO',
      precio_hora: 30
    });

    testSlot = TeacherModel.addAvailability({
      id_profesor: testTeacher.id,
      fecha_hora_inicio: '2030-01-01T10:00:00.000Z',
      fecha_hora_fin: '2030-01-01T11:00:00.000Z',
      disponible: true
    });
  });

  test('Caso 1: Crear reserva con token JWT y slot disponible (POST /api/reservas) -> 201 Created', async () => {
    const res = await request(app)
      .post('/api/reservas')
      .set('Authorization', `Bearer ${authToken}`)
      .send({ id_profesor: testTeacher.id, id_disponibilidad: testSlot.id });

    expect(res.statusCode).toBe(201);
    expect(res.body).toHaveProperty('id');
    expect(res.body).toHaveProperty('id_profesor', testTeacher.id);
    expect(res.body).toHaveProperty('id_disponibilidad', testSlot.id);
    expect(res.body).toHaveProperty('estado', 'pendiente');
  });

  test('Caso 2: Crear reserva sin token JWT (POST /api/reservas) -> 401 Unauthorized', async () => {
    const res = await request(app)
      .post('/api/reservas')
      .send({ id_profesor: testTeacher.id, id_disponibilidad: testSlot.id });

    expect(res.statusCode).toBe(401);
    expect(res.body).toHaveProperty('error');
  });

  test('Caso 3: Crear reserva con token inválido (POST /api/reservas) -> 401 Unauthorized', async () => {
    const res = await request(app)
      .post('/api/reservas')
      .set('Authorization', 'Bearer token_invalido_xyz')
      .send({ id_profesor: testTeacher.id, id_disponibilidad: testSlot.id });

    expect(res.statusCode).toBe(401);
    expect(res.body).toHaveProperty('error');
  });

  test('Caso 4: Crear reserva con slot ya ocupado (POST /api/reservas) -> 400 Bad Request', async () => {
    // Primera reserva ocupa el slot
    await request(app)
      .post('/api/reservas')
      .set('Authorization', `Bearer ${authToken}`)
      .send({ id_profesor: testTeacher.id, id_disponibilidad: testSlot.id });

    // Segunda reserva sobre el mismo slot
    const res = await request(app)
      .post('/api/reservas')
      .set('Authorization', `Bearer ${authToken}`)
      .send({ id_profesor: testTeacher.id, id_disponibilidad: testSlot.id });

    expect(res.statusCode).toBe(400);
    expect(res.body).toHaveProperty('error');
  });

  test('Caso 5: Crear reserva con id_disponibilidad inexistente (POST /api/reservas) -> 404 Not Found', async () => {
    const res = await request(app)
      .post('/api/reservas')
      .set('Authorization', `Bearer ${authToken}`)
      .send({ id_profesor: testTeacher.id, id_disponibilidad: 'slot-inexistente-9999' });

    expect(res.statusCode).toBe(404);
    expect(res.body).toHaveProperty('error');
  });

  test('Caso 6: Crear reserva sin campos obligatorios (POST /api/reservas) -> 400 Bad Request', async () => {
    const res = await request(app)
      .post('/api/reservas')
      .set('Authorization', `Bearer ${authToken}`)
      .send({ id_profesor: testTeacher.id });

    expect(res.statusCode).toBe(400);
    expect(res.body).toHaveProperty('error');
  });

  test('Caso 7: Listar reservas del usuario sin reservas previas (GET /api/reservas) -> 200 con array vacío', async () => {
    const res = await request(app)
      .get('/api/reservas')
      .set('Authorization', `Bearer ${authToken}`);

    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body).toHaveLength(0);
  });

  test('Caso 8: Listar reservas tras crear una (GET /api/reservas) -> 200 con la reserva creada', async () => {
    await request(app)
      .post('/api/reservas')
      .set('Authorization', `Bearer ${authToken}`)
      .send({ id_profesor: testTeacher.id, id_disponibilidad: testSlot.id });

    const res = await request(app)
      .get('/api/reservas')
      .set('Authorization', `Bearer ${authToken}`);

    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body).toHaveLength(1);
    expect(res.body[0]).toHaveProperty('estado', 'pendiente');
  });

  test('Caso 9: Listar reservas sin token JWT (GET /api/reservas) -> 401 Unauthorized', async () => {
    const res = await request(app).get('/api/reservas');

    expect(res.statusCode).toBe(401);
    expect(res.body).toHaveProperty('error');
  });

  test('Caso 10: Aislamiento - otro usuario no ve las reservas del primero (GET /api/reservas) -> array vacío', async () => {
    // Crear reserva con el primer usuario
    await request(app)
      .post('/api/reservas')
      .set('Authorization', `Bearer ${authToken}`)
      .send({ id_profesor: testTeacher.id, id_disponibilidad: testSlot.id });

    // Registrar y loguear un segundo usuario
    await request(app)
      .post('/api/auth/register')
      .send({ email: 'otro@test.com', password: 'password123', nombre: 'Otro Alumno' });

    const resLogin2 = await request(app)
      .post('/api/auth/login')
      .send({ email: 'otro@test.com', password: 'password123' });

    const otroToken = resLogin2.body.token;

    const res = await request(app)
      .get('/api/reservas')
      .set('Authorization', `Bearer ${otroToken}`);

    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body).toHaveLength(0);
  });

  test('Caso 11 (regresión): Crear reserva sobre una franja pasada -> 400 Bad Request', async () => {
    const pastSlot = TeacherModel.addAvailability({
      id_profesor: testTeacher.id,
      fecha_hora_inicio: '2020-01-01T10:00:00.000Z',
      fecha_hora_fin: '2020-01-01T11:00:00.000Z',
      disponible: true
    });

    const res = await request(app)
      .post('/api/reservas')
      .set('Authorization', `Bearer ${authToken}`)
      .send({ id_profesor: testTeacher.id, id_disponibilidad: pastSlot.id });

    expect(res.statusCode).toBe(400);
    expect(res.body).toHaveProperty('error');
  });

  test('Caso 12 (regresión): Otro usuario no puede reservar una franja ya reservada -> 400 Bad Request', async () => {
    await request(app)
      .post('/api/reservas')
      .set('Authorization', `Bearer ${authToken}`)
      .send({ id_profesor: testTeacher.id, id_disponibilidad: testSlot.id });

    await request(app)
      .post('/api/auth/register')
      .send({ email: 'segundo@test.com', password: 'password123', nombre: 'Segundo Alumno' });

    const resLogin2 = await request(app)
      .post('/api/auth/login')
      .send({ email: 'segundo@test.com', password: 'password123' });

    const res = await request(app)
      .post('/api/reservas')
      .set('Authorization', `Bearer ${resLogin2.body.token}`)
      .send({ id_profesor: testTeacher.id, id_disponibilidad: testSlot.id });

    expect(res.statusCode).toBe(400);
    expect(res.body).toHaveProperty('error');
  });
});
