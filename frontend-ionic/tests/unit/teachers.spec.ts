import { createPinia, setActivePinia } from 'pinia';
import { beforeEach, describe, expect, test, vi } from 'vitest';

import teacherService from '@/services/teacherService';
import { useTeachersStore } from '@/stores/teachers';

vi.mock('@/services/teacherService', () => ({
  default: { list: vi.fn(), search: vi.fn(), get: vi.fn(), remove: vi.fn() }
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
    store.items = [{ id: 1, nombre: 'P1' }, { id: 2, nombre: 'P2' }];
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
});
