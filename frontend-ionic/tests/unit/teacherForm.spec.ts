import { createPinia, setActivePinia } from 'pinia';
import { beforeEach, describe, expect, test, vi } from 'vitest';

import teacherService from '@/services/teacherService';
import { useTeachersStore } from '@/stores/teachers';
import { formDataToPayload, teacherToFormData, validateTeacherForm } from '@/utils/validateTeacher';

vi.mock('@/services/teacherService', () => ({
  default: { list: vi.fn(), search: vi.fn(), get: vi.fn(), create: vi.fn(), update: vi.fn(), remove: vi.fn() },
}));

const base = {
  nombre: 'Ana',
  apellido: 'López',
  tematica_imparte: 'Matemáticas, Álgebra',
  nivel_educativo_imparte: 'Bachillerato',
  precio_hora: '20',
  biografia: 'Buena docente',
};

describe('validateTeacherForm (it. 24, reglas de web)', () => {
  test('vacío: errores en obligatorios', () => {
    const { valid, errors } = validateTeacherForm({});
    expect(valid).toBe(false);
    expect(errors.nombre).toBeTruthy();
    expect(errors.tematica_imparte).toBeTruthy();
    expect(errors.nivel_educativo_imparte).toBeTruthy();
  });

  test('límites: nombre >100, 6 materias, nivel >30, bio >100, precio negativo', () => {
    const { valid, errors } = validateTeacherForm({
      ...base,
      nombre: 'x'.repeat(101),
      tematica_imparte: 'a,b,c,d,e,f',
      nivel_educativo_imparte: 'y'.repeat(31),
      biografia: 'z'.repeat(101),
      precio_hora: '-5',
    });
    expect(valid).toBe(false);
    expect(errors.nombre).toBeTruthy();
    expect(errors.tematica_imparte).toBeTruthy();
    expect(errors.nivel_educativo_imparte).toBeTruthy();
    expect(errors.biografia).toBeTruthy();
    expect(errors.precio_hora).toBeTruthy();
  });

  test('válido no devuelve errores', () => {
    expect(validateTeacherForm(base).valid).toBe(true);
    expect(validateTeacherForm({ ...base, precio_hora: '' }).valid).toBe(true);
  });

  test('horarios: fila completa válida, parcial o fin<=inicio no, y máximo 5', () => {
    const completo = { fecha: '2026-12-22', hora_inicio: '16:00', hora_fin: '17:00' };
    expect(validateTeacherForm({ ...base, horarios: [completo] }).valid).toBe(true);
    expect(validateTeacherForm({ ...base, horarios: [{ fecha: '', hora_inicio: '', hora_fin: '' }] }).valid).toBe(true);

    const parcial = validateTeacherForm({
      ...base,
      horarios: [{ fecha: '2026-12-22', hora_inicio: '16:00', hora_fin: '' }],
    });
    expect(parcial.valid).toBe(false);
    expect(parcial.errors.horarios).toBeTruthy();

    const invertido = validateTeacherForm({ ...base, horarios: [{ ...completo, hora_fin: '16:00' }] });
    expect(invertido.valid).toBe(false);
    expect(invertido.errors.horarios).toBeTruthy();

    const seis = validateTeacherForm({ ...base, horarios: Array.from({ length: 6 }, () => completo) });
    expect(seis.valid).toBe(false);
    expect(seis.errors.horarios).toBeTruthy();
  });

  test('payload incluye horarios ISO solo con filas completas', () => {
    const payload = formDataToPayload({
      ...base,
      horarios: [
        { fecha: '2026-12-22', hora_inicio: '16:00', hora_fin: '17:00' },
        { fecha: '', hora_inicio: '', hora_fin: '' },
      ],
    });
    expect(payload.horarios).toEqual([
      { fecha_hora_inicio: '2026-12-22T16:00:00', fecha_hora_fin: '2026-12-22T17:00:00' },
    ]);
    expect(formDataToPayload(base).horarios).toBeUndefined();
  });

  test('al editar, los horarios existentes del profesor se mapean a filas del form', () => {
    const form = teacherToFormData({
      nombre: 'A',
      horarios: [{ fecha_hora_inicio: '2026-12-22T16:00:00', fecha_hora_fin: '2026-12-22T17:30:00' }],
    });
    expect(form.horarios).toEqual([{ fecha: '2026-12-22', hora_inicio: '16:00', hora_fin: '17:30' }]);
  });

  test('payload de edición: con filas incluye horarios y con [] los limpia', () => {
    expect(formDataToPayload({ ...base, horarios: [] }).horarios).toEqual([]);
    expect(
      formDataToPayload({ ...base, horarios: [{ fecha: '2026-12-22', hora_inicio: '16:00', hora_fin: '17:00' }] })
        .horarios,
    ).toEqual([{ fecha_hora_inicio: '2026-12-22T16:00:00', fecha_hora_fin: '2026-12-22T17:00:00' }]);
  });

  test('mapeo teacher <-> form <-> payload', () => {
    const form = teacherToFormData({
      nombre: 'A',
      areas_ensenanza: ['M1', 'M2'],
      nivel_educativo_imparte: 'ESO',
      precio_hora: 10,
    });
    expect(form.tematica_imparte).toBe('M1, M2');
    const payload = formDataToPayload({ ...base, precio_hora: '20' });
    expect(payload.areas_ensenanza).toEqual(['Matemáticas', 'Álgebra']);
    expect(payload.precio_hora).toBe(20);
  });
});

describe('teachers store crear/editar (it. 24)', () => {
  beforeEach(() => {
    setActivePinia(createPinia());
    vi.resetAllMocks();
  });

  test('createTeacher añade arriba con feedback', async () => {
    teacherService.create.mockResolvedValue({ profesor: { id: 'nuevo', nombre: 'Nuevo' } });
    const store = useTeachersStore();
    store.items = [{ id: '1', nombre: 'P1' }];
    const created = await store.createTeacher({ nombre: 'Nuevo' });
    expect(created.id).toBe('nuevo');
    expect(store.items[0].id).toBe('nuevo');
    expect(store.feedbackMessage).toBe('Profesor creado correctamente');
  });

  test('createTeacher envía los horarios al servicio', async () => {
    teacherService.create.mockResolvedValue({ profesor: { id: 'nuevo' } });
    const store = useTeachersStore();
    const horarios = [{ fecha_hora_inicio: '2026-12-22T16:00:00', fecha_hora_fin: '2026-12-22T17:00:00' }];
    await store.createTeacher({ nombre: 'Nuevo', horarios });
    expect(teacherService.create).toHaveBeenCalledWith(expect.objectContaining({ horarios }));
  });

  test('updateTeacher envía los horarios editados al servicio', async () => {
    teacherService.update.mockResolvedValue({ profesor: { id: '1', nombre: 'Cambiado' } });
    const store = useTeachersStore();
    store.items = [{ id: '1', nombre: 'Viejo' }];
    const horarios = [{ fecha_hora_inicio: '2026-12-23T10:00:00', fecha_hora_fin: '2026-12-23T11:00:00' }];
    await store.updateTeacher('1', { nombre: 'Cambiado', horarios });
    expect(teacherService.update).toHaveBeenCalledWith('1', expect.objectContaining({ horarios }));
  });

  test('updateTeacher actualiza item y detalle', async () => {
    teacherService.update.mockResolvedValue({ profesor: { id: '1', nombre: 'Cambiado' } });
    const store = useTeachersStore();
    store.items = [{ id: '1', nombre: 'Viejo' }];
    store.selectedTeacher = { id: '1', nombre: 'Viejo' };
    await store.updateTeacher('1', { nombre: 'Cambiado' });
    expect(store.items[0].nombre).toBe('Cambiado');
    expect(store.selectedTeacher.nombre).toBe('Cambiado');
  });

  test('createTeacher propaga el error', async () => {
    teacherService.create.mockRejectedValue({ status: 0, message: 'sin red' });
    const store = useTeachersStore();
    await expect(store.createTeacher({})).rejects.toMatchObject({ status: 0 });
  });
});
