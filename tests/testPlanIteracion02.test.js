process.env.NODE_ENV = 'test';

const request = require('supertest');
const app = require('../src/app');
const { resetDB } = require('../src/config/db');
const TeacherModel = require('../src/models/teacherModel');

describe('TEST_PLAN Iteración 02 - Verificación de casos del plan de pruebas', () => {
  beforeEach(() => {
    resetDB();
  });

  // Caso 1: Listado cuando no hay profesores registrados
  test('Caso 1: Listado cuando no hay profesores registrados (GET /api/profesores) -> Código 200, array vacío y metadatos coherentes', async () => {
    const res = await request(app).get('/api/profesores');

    expect(res.statusCode).toBe(200);
    expect(res.body).toEqual({
      total: 0,
      page: 1,
      limit: 10,
      totalPages: 0,
      profesores: []
    });
  });

  // Caso 2: Listado de profesores existentes
  test('Caso 2: Listado de profesores existentes (GET /api/profesores) -> Código 200 con proyección id, nombre, apellido y areas_ensenanza', async () => {
    TeacherModel.create({
      nombre: 'María',
      apellido: 'García',
      biografia: 'Doctora en Matemáticas con 10 años de experiencia',
      nivel_educativo_imparte: 'Secundaria y Bachillerato',
      tematica_imparte: 'Matemáticas y Estadística',
      areas_ensenanza: ['Matemáticas', 'Estadística'],
      precio_hora: 25
    });

    TeacherModel.create({
      nombre: 'Javier',
      apellido: 'López',
      biografia: 'Ingeniero informático',
      nivel_educativo_imparte: 'Universidad',
      tematica_imparte: 'Programación',
      areas_ensenanza: ['Python', 'JavaScript'],
      precio_hora: 30
    });

    const res = await request(app).get('/api/profesores');

    expect(res.statusCode).toBe(200);
    expect(res.body.total).toBe(2);
    expect(res.body.profesores).toHaveLength(2);

    const first = res.body.profesores[0];
    expect(first).toHaveProperty('id');
    expect(first.nombre).toBe('María');
    expect(first.apellido).toBe('García');
    expect(first.areas_ensenanza).toEqual(['Matemáticas', 'Estadística']);
    expect(first).not.toHaveProperty('biografia');
    expect(first).not.toHaveProperty('precio_hora');
  });

  // Caso 3: Paginación del listado
  test('Caso 3: Paginación del listado (GET /api/profesores?page=1&limit=2) -> Código 200, elementos solicitados y metadatos de página/total', async () => {
    for (let i = 1; i <= 5; i++) {
      TeacherModel.create({
        nombre: `Profesor ${i}`,
        apellido: `Apellido ${i}`,
        areas_ensenanza: [`Materia ${i}`]
      });
    }

    const resPage1 = await request(app).get('/api/profesores?page=1&limit=2');
    expect(resPage1.statusCode).toBe(200);
    expect(resPage1.body.profesores).toHaveLength(2);
    expect(resPage1.body.page).toBe(1);
    expect(resPage1.body.limit).toBe(2);
    expect(resPage1.body.total).toBe(5);
    expect(resPage1.body.totalPages).toBe(3);
    expect(resPage1.body.profesores[0].nombre).toBe('Profesor 1');

    const resPage2 = await request(app).get('/api/profesores?page=2&limit=2');
    expect(resPage2.statusCode).toBe(200);
    expect(resPage2.body.profesores).toHaveLength(2);
    expect(resPage2.body.page).toBe(2);
    expect(resPage2.body.profesores[0].nombre).toBe('Profesor 3');

    const resPage3 = await request(app).get('/api/profesores?page=3&limit=2');
    expect(resPage3.statusCode).toBe(200);
    expect(resPage3.body.profesores).toHaveLength(1);
    expect(resPage3.body.profesores[0].nombre).toBe('Profesor 5');
  });

  // Caso 4: Consulta de detalle de profesor existente
  test('Caso 4: Consulta de detalle de profesor existente (GET /api/profesores/:id) -> Código 200 y detalle completo', async () => {
    const created = TeacherModel.create({
      nombre: 'Laura',
      apellido: 'Sánchez',
      biografia: 'Graduada en Filología Inglesa',
      nivel_educativo_imparte: 'Todos los niveles',
      tematica_imparte: 'Idiomas',
      areas_ensenanza: ['Inglés', 'Francés'],
      precio_hora: 22
    });

    const res = await request(app).get(`/api/profesores/${created.id}`);

    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty('profesor');
    expect(res.body.profesor).toEqual(expect.objectContaining({
      id: created.id,
      nombre: 'Laura',
      apellido: 'Sánchez',
      biografia: 'Graduada en Filología Inglesa',
      nivel_educativo_imparte: 'Todos los niveles',
      tematica_imparte: 'Idiomas',
      areas_ensenanza: ['Inglés', 'Francés'],
      precio_hora: 22
    }));
  });

  // Caso 5: Consulta de detalle de profesor inexistente
  test('Caso 5: Consulta de detalle de profesor inexistente (GET /api/profesores/:id) -> Código 404 con mensaje descriptivo', async () => {
    const res = await request(app).get('/api/profesores/id-inexistente-12345');

    expect(res.statusCode).toBe(404);
    expect(res.body).toHaveProperty('error');
    expect(res.body.error).toMatch(/no encontrado/i);
  });

  // Caso 6: Consulta de horarios disponibles de un profesor
  test('Caso 6: Consulta de horarios disponibles de un profesor (GET /api/profesores/:id/horarios) -> Código 200 y franjas con disponible: true', async () => {
    const teacher = TeacherModel.create({
      nombre: 'Pedro',
      apellido: 'Martínez',
      areas_ensenanza: ['Química']
    });

    TeacherModel.addAvailability({
      id_profesor: teacher.id,
      fecha_hora_inicio: '2026-10-10T10:00:00Z',
      fecha_hora_fin: '2026-10-10T11:00:00Z',
      disponible: true
    });

    TeacherModel.addAvailability({
      id_profesor: teacher.id,
      fecha_hora_inicio: '2026-10-10T12:00:00Z',
      fecha_hora_fin: '2026-10-10T13:00:00Z',
      disponible: false
    });

    TeacherModel.addAvailability({
      id_profesor: 'otro-profesor',
      fecha_hora_inicio: '2026-10-10T10:00:00Z',
      fecha_hora_fin: '2026-10-10T11:00:00Z',
      disponible: true
    });

    const res = await request(app).get(`/api/profesores/${teacher.id}/horarios`);

    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty('horarios');
    expect(res.body.horarios).toHaveLength(1);
    expect(res.body.horarios[0]).toEqual(expect.objectContaining({
      id_profesor: teacher.id,
      fecha_hora_inicio: '2026-10-10T10:00:00Z',
      fecha_hora_fin: '2026-10-10T11:00:00Z',
      disponible: true
    }));
  });

  // Caso 7: Consulta de horarios de profesor sin disponibilidad activa
  test('Caso 7: Consulta de horarios de profesor sin disponibilidad activa -> Código 200 y array vacío', async () => {
    const teacher = TeacherModel.create({
      nombre: 'Elena',
      apellido: 'Navarro',
      areas_ensenanza: ['Biología']
    });

    const res = await request(app).get(`/api/profesores/${teacher.id}/horarios`);

    expect(res.statusCode).toBe(200);
    expect(res.body).toEqual({ horarios: [] });
  });

  // Caso 8: Consulta de horarios para un profesor inexistente
  test('Caso 8: Consulta de horarios para un profesor inexistente (GET /api/profesores/:id/horarios) -> Código 404 indicando que no existe', async () => {
    const res = await request(app).get('/api/profesores/id-falso-9999/horarios');

    expect(res.statusCode).toBe(404);
    expect(res.body).toHaveProperty('error');
    expect(res.body.error).toMatch(/no encontrado/i);
  });

  // Caso 9: Acceso público a los endpoints sin cabecera Authorization
  test('Caso 9: Acceso público a los endpoints sin cabecera Authorization -> Código 200 sin requerir token JWT', async () => {
    const teacher = TeacherModel.create({
      nombre: 'Roberto',
      apellido: 'Gómez',
      areas_ensenanza: ['Historia']
    });

    const resList = await request(app).get('/api/profesores');
    expect(resList.statusCode).toBe(200);

    const resDetail = await request(app).get(`/api/profesores/${teacher.id}`);
    expect(resDetail.statusCode).toBe(200);

    const resHours = await request(app).get(`/api/profesores/${teacher.id}/horarios`);
    expect(resHours.statusCode).toBe(200);
  });

  // Caso 10: Consultar reservas asociadas a un profesor
  test('Caso 10: Consultar reservas asociadas a un profesor (GET /api/profesores/:id/reservas) -> Código 200 con listado de reservas', async () => {
    const teacher = TeacherModel.create({
      nombre: 'Clara',
      apellido: 'Méndez',
      areas_ensenanza: ['Física']
    });

    const db = require('../src/config/db');
    const data = db.readData();
    data.reservas = [
      {
        id: 'reserva-test-prof-1',
        id_usuario: 'user-1',
        id_profesor: String(teacher.id),
        id_disponibilidad: 'disp-1',
        estado: 'pendiente'
      },
      {
        id: 'reserva-test-prof-2',
        id_usuario: 'user-2',
        id_profesor: 'otro-profesor-id',
        id_disponibilidad: 'disp-2',
        estado: 'confirmada'
      }
    ];
    db.writeData(data);

    const res = await request(app).get(`/api/profesores/${teacher.id}/reservas`);
    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body).toHaveLength(1);
    expect(res.body[0].id).toBe('reserva-test-prof-1');
    expect(res.body[0].id_profesor).toBe(String(teacher.id));
  });
});
