import { createPinia, setActivePinia } from 'pinia';
import { beforeEach, describe, expect, test, vi } from 'vitest';

import teacherService from '@/services/teacherService';
import { useTeachersStore } from '@/stores/teachers';

vi.mock('@/services/teacherService', () => ({
  default: { list: vi.fn(), search: vi.fn(), get: vi.fn(), create: vi.fn(), update: vi.fn(), remove: vi.fn() },
}));

const page = (ids, total) => ({ profesores: ids.map((id) => ({ id, nombre: `P${id}` })), total, page: 1, limit: 6 });

describe('teachers store (it. 23, scroll infinito)', () => {
  beforeEach(() => {
    setActivePinia(createPinia());
    vi.resetAllMocks();
  });

  test('fetchTeachers(1) reemplaza y calcula hasMore', async () => {
    teacherService.list.mockResolvedValue(page([1, 2], 4));
    const store = useTeachersStore();
    await store.fetchTeachers(1);
    expect(store.items.map((t) => t.id)).toEqual([1, 2]);
    expect(store.total).toBe(4);
    expect(store.hasMore).toBe(true);
  });

  test('fetchNextPage añade debajo y al completar pone hasMore:false', async () => {
    teacherService.list
      .mockResolvedValueOnce({ profesores: [{ id: 1, nombre: 'P1' }], total: 2, page: 1, limit: 1 })
      .mockResolvedValueOnce({ profesores: [{ id: 2, nombre: 'P2' }], total: 2, page: 2, limit: 1 });
    const store = useTeachersStore();
    store.limit = 1;
    await store.fetchTeachers(1);
    await store.fetchNextPage();
    expect(store.items.map((t) => t.id)).toEqual([1, 2]);
    expect(store.hasMore).toBe(false);
  });

  test('error en pág.+ conserva items con moreError', async () => {
    teacherService.list
      .mockResolvedValueOnce({ profesores: [{ id: 1, nombre: 'P1' }], total: 2, page: 1, limit: 1 })
      .mockRejectedValueOnce({ status: 0, message: 'caído' });
    const store = useTeachersStore();
    store.limit = 1;
    await store.fetchTeachers(1);
    await store.fetchNextPage();
    expect(store.items.map((t) => t.id)).toEqual([1]);
    expect(store.moreError).toBe('caído');
  });

  test('refreshTeachers resetea a pág.1 y ante fallo conserva datos', async () => {
    teacherService.list.mockResolvedValue({ profesores: [{ id: 9, nombre: 'P9' }], total: 1, page: 1, limit: 6 });
    const store = useTeachersStore();
    store.items = [{ id: 1, nombre: 'P1' }];
    store.total = 5;
    store.page = 3;
    await store.refreshTeachers();
    expect(store.page).toBe(1);
    expect(store.items.map((t) => t.id)).toEqual([9]);

    teacherService.list.mockRejectedValue({ status: 0, message: 'sin red' });
    await expect(store.refreshTeachers()).rejects.toThrow('sin red');
    expect(store.items.map((t) => t.id)).toEqual([9]);
  });

  test('resetTeachers vacía listado y detalle', async () => {
    const store = useTeachersStore();
    store.items = [{ id: 1 }];
    store.selectedTeacher = { id: 1 };
    store.resetTeachers();
    expect(store.items).toEqual([]);
    expect(store.selectedTeacher).toBeNull();
    expect(store.hasMore).toBe(true);
  });

  test('deleteTeacher borra en local sin refetch y actualiza total/hasMore', async () => {
    teacherService.remove.mockResolvedValue({});
    const store = useTeachersStore();
    store.items = [
      { id: 1, nombre: 'P1' },
      { id: 2, nombre: 'P2' },
    ];
    store.total = 3;
    store.limit = 6;
    store.selectedTeacher = { id: 2 };
    store.selectedTeacherId = 2;
    await store.deleteTeacher(2);
    expect(teacherService.remove).toHaveBeenCalledWith(2);
    expect(store.items.map((t) => t.id)).toEqual([1]);
    expect(store.total).toBe(2);
    expect(store.hasMore).toBe(true);
    expect(store.selectedTeacher).toBeNull();
    expect(store.feedbackMessage).toBe('Profesor eliminado correctamente');
  });

  test('deleteTeacher ante error propaga y no muta', async () => {
    teacherService.remove.mockRejectedValue({ status: 403, message: 'sin permiso' });
    const store = useTeachersStore();
    store.items = [{ id: 1, nombre: 'P1' }];
    store.total = 1;
    await expect(store.deleteTeacher(1)).rejects.toMatchObject({ status: 403 });
    expect(store.items.map((t) => t.id)).toEqual([1]);
    expect(store.total).toBe(1);
  });

  test('it.26 setFilters combina nombre+materia+nivel y usa search en pág.1', async () => {
    teacherService.search.mockResolvedValue(page([7], 1));
    const store = useTeachersStore();
    await store.setFilters({ nombre: 'Ana', materia: 'Mates', nivel_educativo: 'Primaria' });
    expect(teacherService.search).toHaveBeenCalledWith({
      nombre: 'Ana',
      materia: 'Mates',
      nivel_educativo: 'Primaria',
      page: 1,
      limit: 6,
    });
    expect(store.filters).toEqual({ nombre: 'Ana', materia: 'Mates', nivel_educativo: 'Primaria' });
    expect(store.items.map((t) => t.id)).toEqual([7]);
    expect(store.page).toBe(1);
  });

  test('it.26 clearFilters vuelve a list en pág.1 sin filtros', async () => {
    teacherService.list.mockResolvedValue(page([1], 1));
    const store = useTeachersStore();
    store.filters = { nombre: 'Ana', materia: 'Mates', nivel_educativo: '' };
    await store.clearFilters();
    expect(teacherService.list).toHaveBeenCalledWith({ page: 1, limit: 6 });
    expect(store.filters).toEqual({ nombre: '', materia: '', nivel_educativo: '' });
    expect(store.hasActiveFilters()).toBe(false);
  });

  test('it.26 fetchNextPage con filtros mantiene la búsqueda y hace append', async () => {
    teacherService.search
      .mockResolvedValueOnce({ profesores: [{ id: 1 }], total: 2, page: 1, limit: 1 })
      .mockResolvedValueOnce({ profesores: [{ id: 2 }], total: 2, page: 2, limit: 1 });
    const store = useTeachersStore();
    store.limit = 1;
    await store.setFilters({ nombre: 'Ana', materia: '', nivel_educativo: '' });
    await store.fetchNextPage();
    expect(teacherService.search).toHaveBeenLastCalledWith({
      nombre: 'Ana',
      materia: undefined,
      nivel_educativo: undefined,
      page: 2,
      limit: 1,
    });
    expect(store.items.map((t) => t.id)).toEqual([1, 2]);
    expect(store.hasMore).toBe(false);
  });

  test('it.26 refreshTeachers mantiene texto y filtros y recarga pág.1 filtrada', async () => {
    teacherService.search.mockResolvedValue(page([9], 1));
    const store = useTeachersStore();
    store.filters = { nombre: 'Ana', materia: 'Mates', nivel_educativo: 'Primaria' };
    store.items = [{ id: 1 }];
    store.page = 3;
    await store.refreshTeachers();
    expect(teacherService.search).toHaveBeenCalledWith({
      nombre: 'Ana',
      materia: 'Mates',
      nivel_educativo: 'Primaria',
      page: 1,
      limit: 6,
    });
    expect(store.filters).toEqual({ nombre: 'Ana', materia: 'Mates', nivel_educativo: 'Primaria' });
    expect(store.page).toBe(1);
    expect(store.items.map((t) => t.id)).toEqual([9]);
  });

  test('it.26 resetTeachers limpia la búsqueda además del listado', async () => {
    const store = useTeachersStore();
    store.filters = { nombre: 'Ana', materia: 'Mates', nivel_educativo: 'Primaria' };
    store.items = [{ id: 1 }];
    store.resetTeachers();
    expect(store.filters).toEqual({ nombre: '', materia: '', nivel_educativo: '' });
    expect(store.hasActiveFilters()).toBe(false);
  });

  test('it.26 búsqueda sin resultados: vacío y 404 quedan sin error', async () => {
    const store = useTeachersStore();
    teacherService.search.mockResolvedValue({ profesores: [], total: 0 });
    await store.setFilters({ nombre: 'Zzz', materia: '', nivel_educativo: '' });
    expect(store.items).toEqual([]);
    expect(store.total).toBe(0);
    expect(store.error).toBeNull();
    expect(store.hasMore).toBe(false);

    teacherService.search.mockRejectedValue({ status: 404, message: 'no encontrado' });
    await store.fetchTeachers(1);
    expect(store.items).toEqual([]);
    expect(store.error).toBeNull();
    expect(store.hasMore).toBe(false);
  });

  test('it.26 crear/editar/borrar con filtros recargan el resultado filtrado', async () => {
    const store = useTeachersStore();
    store.filters = { nombre: 'Ana', materia: '', nivel_educativo: '' };

    teacherService.create.mockResolvedValue({ profesor: { id: 99, nombre: 'Nuevo' } });
    teacherService.search.mockResolvedValue(page([5], 1));
    await store.createTeacher({ nombre: 'Nuevo' });
    expect(store.items.map((t) => t.id)).toEqual([5]);

    teacherService.update.mockResolvedValue({ profesor: { id: 5, nombre: 'Editado' } });
    teacherService.search.mockResolvedValue(page([5], 1));
    await store.updateTeacher(5, { nombre: 'Editado' });
    expect(teacherService.search).toHaveBeenCalled();
    expect(store.items.map((t) => t.id)).toEqual([5]);

    teacherService.remove.mockResolvedValue({});
    teacherService.search.mockResolvedValue(page([1], 1));
    store.items = [{ id: 2, nombre: 'P2' }];
    await store.deleteTeacher(2);
    expect(store.items.map((t) => t.id)).toEqual([1]);
    expect(store.feedbackMessage).toBe('Profesor eliminado correctamente');
  });
});
