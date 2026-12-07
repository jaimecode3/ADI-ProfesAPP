import { createPinia, setActivePinia } from 'pinia';
import { beforeEach, describe, expect, test, vi } from 'vitest';

import teacherService from '@/services/teacherService';
import { useTeachersStore } from '@/stores/teachers';
import { formDataToPayload, teacherToFormData, validateTeacherForm } from '@/utils/validateTeacher';

vi.mock('@/services/teacherService', () => ({
  default: { list: vi.fn(), search: vi.fn(), get: vi.fn(), create: vi.fn(), update: vi.fn(), remove: vi.fn() }
}));

const base = {
  nombre: 'Ana',
  apellido: 'López',
  tematica_imparte: 'Matemáticas, Álgebra',
  nivel_educativo_imparte: 'Bachillerato',
  precio_hora: '20',
  biografia: 'Buena docente'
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
      precio_hora: '-5'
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

  test('mapeo teacher <-> form <-> payload', () => {
    const form = teacherToFormData({ nombre: 'A', areas_ensenanza: ['M1', 'M2'], nivel_educativo_imparte: 'ESO', precio_hora: 10 });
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
