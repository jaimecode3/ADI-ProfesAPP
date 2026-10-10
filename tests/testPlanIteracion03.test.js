process.env.NODE_ENV = 'test';

const request = require('supertest');
const app = require('../src/app');
const { resetDB } = require('../src/config/db');
const TeacherModel = require('../src/models/teacherModel');

describe('TEST_PLAN Iteración 03 - Búsqueda y filtrado de profesores', () => {
  let teacherJuan, teacherAna;

  beforeEach(() => {
    resetDB();

    teacherJuan = TeacherModel.create({
      nombre: 'Juan',
      apellido: 'Pérez',
      biografia: 'Profesor de matemáticas',
      nivel_educativo_imparte: 'Bachillerato',
      tematica_imparte: 'Matematicas',
      areas_ensenanza: ['Matematicas', 'Calculo'],
      precio_hora: 20
    });

    teacherAna = TeacherModel.create({
      nombre: 'Ana',
      apellido: 'Gómez',
      biografia: 'Profesora de física y química',
      nivel_educativo_imparte: 'Secundaria',
      tematica_imparte: 'Fisica',
      areas_ensenanza: ['Fisica', 'Quimica'],
      precio_hora: 25
    });

    TeacherModel.addAvailability({
      id_profesor: teacherJuan.id,
      fecha_hora_inicio: '2026-10-15T10:00:00.000Z',
      fecha_hora_fin: '2026-10-15T11:00:00.000Z',
      disponible: true
    });

    TeacherModel.addAvailability({
      id_profesor: teacherAna.id,
      fecha_hora_inicio: '2026-10-20T10:00:00.000Z',
      fecha_hora_fin: '2026-10-20T11:00:00.000Z',
      disponible: false
    });
  });

  test('Caso 1: Búsqueda por nombre de profesor (GET /api/profesores/search?nombre=Juan) -> 200 con resultados', async () => {
    const res = await request(app).get('/api/profesores/search?nombre=juan');
    expect(res.statusCode).toBe(200);
    expect(res.body.profesores).toHaveLength(1);
    expect(res.body.profesores[0].nombre).toBe('Juan');
  });

  test('Caso 2: Búsqueda por nivel educativo (GET /api/profesores/search?nivel_educativo=Bachillerato) -> 200 con resultados', async () => {
    const res = await request(app).get('/api/profesores/search?nivel_educativo=Bachillerato');
    expect(res.statusCode).toBe(200);
    expect(res.body.profesores).toHaveLength(1);
    expect(res.body.profesores[0].nombre).toBe('Juan');
  });

  test('Caso 3: Búsqueda por materia/área (GET /api/profesores/search?materia=Matematicas) -> 200 con resultados', async () => {
    const res = await request(app).get('/api/profesores/search?materia=Matematicas');
    expect(res.statusCode).toBe(200);
    expect(res.body.profesores).toHaveLength(1);
    expect(res.body.profesores[0].nombre).toBe('Juan');
  });

  test('Caso 4: Búsqueda por disponibilidad temporal (GET /api/profesores/search?fecha_inicio=...&fecha_fin=...) -> 200 con resultados', async () => {
    const res = await request(app).get('/api/profesores/search?fecha_inicio=2026-10-15T00:00:00.000Z&fecha_fin=2026-10-15T23:59:59.000Z');
    expect(res.statusCode).toBe(200);
    expect(res.body.profesores).toHaveLength(1);
    expect(res.body.profesores[0].nombre).toBe('Juan');
  });

  test('Caso 5: Búsqueda combinada con varios filtros -> 200 con resultados coincidentes', async () => {
    const res = await request(app).get('/api/profesores/search?nombre=Juan&materia=Matematicas&nivel_educativo=Bachillerato');
    expect(res.statusCode).toBe(200);
    expect(res.body.profesores).toHaveLength(1);
    expect(res.body.profesores[0].nombre).toBe('Juan');
  });

  test('Caso 6: Búsqueda sin coincidencias -> 404 Not Found', async () => {
    const res = await request(app).get('/api/profesores/search?nombre=Inexistente');
    expect(res.statusCode).toBe(404);
    expect(res.body).toHaveProperty('error');
  });

  test('Caso 7: Acceso público al endpoint de búsqueda sin token -> 200 o 404 sin error de autenticación', async () => {
    const res = await request(app).get('/api/profesores/search?nombre=Juan');
    expect(res.statusCode).toBe(200);
  });
});
