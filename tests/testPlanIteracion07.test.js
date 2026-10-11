process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test_jwt_secret_12345';

const request = require('supertest');
const app = require('../src/app');
const { resetDB, readData, writeData } = require('../src/config/db');
const TeacherModel = require('../src/models/teacherModel');

describe('TEST_PLAN Iteración 07 - Borrar reservas', () => {
  let authToken;
  let otroToken;
  let testTeacher;
  let futureSlot;
  let pastSlot;

  beforeEach(async () => {
    resetDB();

    // Registrar y loguear usuario principal
    await request(app)
      .post('/api/auth/register')
      .send({ email: 'alumno@test.com', password: 'password123', nombre: 'Alumno Test' });

    const resLogin = await request(app)
      .post('/api/auth/login')
      .send({ email: 'alumno@test.com', password: 'password123' });

    authToken = resLogin.body.token;

    // Registrar y loguear segundo usuario
    await request(app)
      .post('/api/auth/register')
      .send({ email: 'otro@test.com', password: 'password123', nombre: 'Otro' });

    const resLogin2 = await request(app)
      .post('/api/auth/login')
      .send({ email: 'otro@test.com', password: 'password123' });

    otroToken = resLogin2.body.token;

    // Crear profesor y slots
    testTeacher = TeacherModel.create({
      nombre: 'Profesor',
      apellido: 'Test',
      tematica_imparte: 'Matematicas',
      areas_ensenanza: ['Matematicas'],
      nivel_educativo_imparte: 'ESO',
      precio_hora: 30
    });

    futureSlot = TeacherModel.addAvailability({
      id_profesor: testTeacher.id,
      fecha_hora_inicio: '2030-01-01T10:00:00.000Z',
      fecha_hora_fin: '2030-01-01T11:00:00.000Z',
      disponible: true
    });

    pastSlot = TeacherModel.addAvailability({
      id_profesor: testTeacher.id,
      fecha_hora_inicio: '2020-01-01T10:00:00.000Z',
      fecha_hora_fin: '2020-01-01T11:00:00.000Z',
      disponible: true
    });
  });

  // Caso 1: Cancelación exitosa de reserva propia con token válido (200); la reserva eliminada se devuelve en el cuerpo.
  test('Caso 1: Cancelación exitosa propia con token válido -> 200 con reserva en el cuerpo', async () => {
    const resCreate = await request(app)
      .post('/api/reservas')
      .set('Authorization', `Bearer ${authToken}`)
      .send({ id_profesor: testTeacher.id, id_disponibilidad: futureSlot.id });

    const reservaId = resCreate.body.id;

    const res = await request(app)
      .delete(`/api/reservas/${reservaId}`)
      .set('Authorization', `Bearer ${authToken}`);

    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty('id', reservaId);
  });

  // Caso 2: El slot vuelve a `disponible: true` tras la cancelación.
  test('Caso 2: El slot vuelve a disponible:true tras la cancelación', async () => {
    const resCreate = await request(app)
      .post('/api/reservas')
      .set('Authorization', `Bearer ${authToken}`)
      .send({ id_profesor: testTeacher.id, id_disponibilidad: futureSlot.id });

    await request(app)
      .delete(`/api/reservas/${resCreate.body.id}`)
      .set('Authorization', `Bearer ${authToken}`);

    const data = readData();
    const slot = data.disponibilidad.find(s => String(s.id) === String(futureSlot.id));
    expect(slot.disponible).toBe(true);
  });

  // Caso 3: Rechazo sin token (401) en DELETE.
  test('Caso 3: Sin token JWT -> 401 Unauthorized', async () => {
    const res = await request(app).delete('/api/reservas/cualquier-id');

    expect(res.statusCode).toBe(401);
    expect(res.body).toHaveProperty('error');
  });

  // Caso 4: Rechazo con token inválido (401) en DELETE.
  test('Caso 4: Token inválido -> 401 Unauthorized', async () => {
    const res = await request(app)
      .delete('/api/reservas/cualquier-id')
      .set('Authorization', 'Bearer token_invalido_xyz');

    expect(res.statusCode).toBe(401);
    expect(res.body).toHaveProperty('error');
  });

  // Caso 5: Rechazo 403 al intentar cancelar la reserva de otro usuario.
  test('Caso 5: Cancelar reserva de otro usuario -> 403 Forbidden', async () => {
    const resCreate = await request(app)
      .post('/api/reservas')
      .set('Authorization', `Bearer ${authToken}`)
      .send({ id_profesor: testTeacher.id, id_disponibilidad: futureSlot.id });

    const res = await request(app)
      .delete(`/api/reservas/${resCreate.body.id}`)
      .set('Authorization', `Bearer ${otroToken}`);

    expect(res.statusCode).toBe(403);
    expect(res.body).toHaveProperty('error');
  });

  // Caso 6: Rechazo 404 al usar un `id` de reserva inexistente.
  test('Caso 6: id de reserva inexistente -> 404 Not Found', async () => {
    const res = await request(app)
      .delete('/api/reservas/reserva-inexistente-9999')
      .set('Authorization', `Bearer ${authToken}`);

    expect(res.statusCode).toBe(404);
    expect(res.body).toHaveProperty('error');
  });

  // Caso 7: Rechazo 400 al intentar cancelar una reserva cuya `fecha_hora_inicio` es en el pasado.
  test('Caso 7: Cancelar reserva cuya fecha_hora_inicio ya pasó -> 400 Bad Request', async () => {
    // Insertar reserva directamente vinculada al slot pasado
    const data = readData();
    const reservaPasada = {
      id: 'reserva-pasada-test',
      id_usuario: String(data.usuarios[0].id),
      id_profesor: String(testTeacher.id),
      id_disponibilidad: String(pastSlot.id),
      estado: 'pendiente',
      createdAt: new Date().toISOString()
    };
    data.reservas.push(reservaPasada);
    const slotIdx = data.disponibilidad.findIndex(s => String(s.id) === String(pastSlot.id));
    if (slotIdx !== -1) data.disponibilidad[slotIdx].disponible = false;
    writeData(data);

    const res = await request(app)
      .delete('/api/reservas/reserva-pasada-test')
      .set('Authorization', `Bearer ${authToken}`);

    expect(res.statusCode).toBe(400);
    expect(res.body).toHaveProperty('error');
  });
});
