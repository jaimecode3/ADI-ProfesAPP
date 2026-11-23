/**
 * RECORRIDO COMPLETO E2E (backend real: app Express + Supertest, BD en memoria).
 *
 * Datos necesarios para repetirlo (se crean solos en el beforeAll, no hace
 * falta seed ni estado previo):
 *   - Usuario: recorrido@test.com / Recorrido123 (nombre "Recorrido")
 *   - Profesor creado en el paso 2: nombre "Profe Recorrido", materia "Mates E2E"
 *
 * Pasos: 1 registro+login, 2 crear profesor, 3 localizarlo en el listado,
 * 4 consultar su detalle, 5 editarlo y ver el cambio, 6 eliminarlo y
 * comprobar que desaparece, 7 cerrar sesión (el backend es stateless JWT:
 * cerrar sesión = descartar el token; se comprueba que sin token las rutas
 * protegidas devuelven 401).
 *
 * Ejecución: npx jest tests/recorrido_completo.test.js --runInBand
 * Resultado obtenido: 7/7 en verde.
 */
process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test_jwt_secret_12345';

const request = require('supertest');
const app = require('../src/app');
const { resetDB } = require('../src/config/db');

describe('Recorrido completo: login, crear, listar, detalle, editar, borrar y logout', () => {
  const EMAIL = 'recorrido@test.com';
  const PASS = 'Recorrido123';
  let token;
  let teacherId;

  beforeAll(async () => {
    resetDB();
  });

  test('1. Registro e inicio de sesión (caso correcto)', async () => {
    const reg = await request(app).post('/api/auth/register')
      .send({ email: EMAIL, password: PASS, nombre: 'Recorrido' });
    expect(reg.statusCode).toBe(201);

    const login = await request(app).post('/api/auth/login')
      .send({ email: EMAIL, password: PASS });
    expect(login.statusCode).toBe(200);
    expect(login.body).toHaveProperty('token');
    token = login.body.token;
  });

  test('2. Crear un profesor con sesión', async () => {
    const res = await request(app).post('/api/profesores')
      .set('Authorization', `Bearer ${token}`)
      .send({
        nombre: 'Profe Recorrido',
        tematica_imparte: 'Mates E2E',
        areas_ensenanza: ['Mates E2E'],
        nivel_educativo_imparte: 'ESO',
        precio_hora: 20
      });
    expect(res.statusCode).toBe(201);
    expect(res.body.profesor).toHaveProperty('id');
    teacherId = res.body.profesor.id;
  });

  test('3. Localizarlo en el listado', async () => {
    const res = await request(app).get('/api/profesores');
    expect(res.statusCode).toBe(200);
    const ids = (res.body.profesores || []).map((p) => String(p.id));
    expect(ids).toContain(String(teacherId));
  });

  test('4. Consultar su detalle', async () => {
    const res = await request(app).get(`/api/profesores/${teacherId}`);
    expect(res.statusCode).toBe(200);
    expect(res.body.profesor.nombre).toBe('Profe Recorrido');
  });

  test('5. Editarlo y ver el cambio reflejado en el detalle', async () => {
    const edit = await request(app).put(`/api/profesores/${teacherId}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ precio_hora: 33 });
    expect(edit.statusCode).toBe(200);

    const detail = await request(app).get(`/api/profesores/${teacherId}`);
    expect(detail.body.profesor.precio_hora).toBe(33);
  });

  test('6. Eliminarlo y comprobar que desaparece del detalle y del listado', async () => {
    const del = await request(app).delete(`/api/profesores/${teacherId}`)
      .set('Authorization', `Bearer ${token}`);
    expect(del.statusCode).toBe(200);

    const detail = await request(app).get(`/api/profesores/${teacherId}`);
    expect(detail.statusCode).toBe(404);

    const list = await request(app).get('/api/profesores');
    const ids = (list.body.profesores || []).map((p) => String(p.id));
    expect(ids).not.toContain(String(teacherId));
  });

  test('7. Cerrar sesión: sin token las rutas protegidas devuelven 401', async () => {
    token = null; // el cliente descarta el token al cerrar sesión
    const res = await request(app).post('/api/profesores')
      .send({ nombre: 'No debería crearse', areas_ensenanza: ['X'] });
    expect(res.statusCode).toBe(401);
  });
});
