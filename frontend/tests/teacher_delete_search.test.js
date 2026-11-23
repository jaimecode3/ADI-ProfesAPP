import { describe, it, expect, beforeEach, vi } from 'vitest';
import { setActivePinia, createPinia } from 'pinia';
import { useTeachersStore } from '../src/stores/teachers';
import teacherService from '../src/services/teacherService';

describe('Iteración 15 - Eliminar y Buscar Profesores', () => {
  beforeEach(() => {
    setActivePinia(createPinia());
    vi.restoreAllMocks();
  });

  describe('useTeachersStore - Búsqueda y Filtrado', () => {
    it('estado inicial contiene filtros vacíos y hasActiveFilters() es false', () => {
      const store = useTeachersStore();
      expect(store.filters).toEqual({
        nombre: '',
        materia: '',
        nivel_educativo: ''
      });
      expect(store.hasActiveFilters()).toBe(false);
    });

    it('setFilters actualiza filtros, reinicia página a 1 e invoca teacherService.search', async () => {
      const store = useTeachersStore();
      store.page = 3;

      const mockSearchResult = {
        profesores: [
          { id: '1', nombre: 'Juan Pérez', materias: ['Matemáticas'] }
        ],
        total: 1,
        page: 1,
        limit: 6
      };

      const searchSpy = vi.spyOn(teacherService, 'search').mockResolvedValue(mockSearchResult);

      await store.setFilters({ nombre: 'Juan', materia: 'Matemáticas' });

      expect(store.filters.nombre).toBe('Juan');
      expect(store.filters.materia).toBe('Matemáticas');
      expect(store.hasActiveFilters()).toBe(true);
      expect(store.page).toBe(1);
      expect(searchSpy).toHaveBeenCalledWith({
        nombre: 'Juan',
        materia: 'Matemáticas',
        nivel_educativo: undefined,
        page: 1,
        limit: 6
      });
      expect(store.items).toEqual(mockSearchResult.profesores);
      expect(store.total).toBe(1);
      expect(store.totalPages).toBe(1);
    });

    it('clearFilters reinicia filtros, vuelve a página 1 e invoca teacherService.list', async () => {
      const store = useTeachersStore();
      store.filters = { nombre: 'Juan', materia: 'Matemáticas', nivel_educativo: '' };
      store.page = 2;

      const mockListResult = {
        profesores: [{ id: '1', nombre: 'Ana' }, { id: '2', nombre: 'Carlos' }],
        total: 2,
        page: 1,
        limit: 6
      };

      const listSpy = vi.spyOn(teacherService, 'list').mockResolvedValue(mockListResult);

      await store.clearFilters();

      expect(store.filters).toEqual({ nombre: '', materia: '', nivel_educativo: '' });
      expect(store.hasActiveFilters()).toBe(false);
      expect(store.page).toBe(1);
      expect(listSpy).toHaveBeenCalledWith({ page: 1, limit: 6 });
      expect(store.items).toEqual(mockListResult.profesores);
    });

    it('búsqueda que devuelve 404 se normaliza como sin resultados (items vacíos, sin error)', async () => {
      const store = useTeachersStore();
      store.filters = { nombre: 'Inexistente' };

      vi.spyOn(teacherService, 'search').mockRejectedValue({
        status: 404,
        message: 'No se encontraron profesores con los criterios especificados'
      });

      await store.fetchTeachers(1);

      expect(store.items).toEqual([]);
      expect(store.total).toBe(0);
      expect(store.totalPages).toBe(1);
      expect(store.error).toBeNull(); // No es un error de conexión, es resultado vacío
      expect(store.loading).toBe(false);
    });
  });

  describe('useTeachersStore - Borrado de Profesores', () => {
    it('deleteTeacher invoca teacherService.remove y recarga el listado', async () => {
      const store = useTeachersStore();
      store.items = [
        { id: '1', nombre: 'Profesor 1' },
        { id: '2', nombre: 'Profesor 2' }
      ];
      store.total = 2;
      store.page = 1;

      const removeSpy = vi.spyOn(teacherService, 'remove').mockResolvedValue({ message: 'Eliminado' });
      const listSpy = vi.spyOn(teacherService, 'list').mockResolvedValue({
        profesores: [{ id: '2', nombre: 'Profesor 2' }],
        total: 1,
        page: 1,
        limit: 6
      });

      await store.deleteTeacher('1');

      expect(removeSpy).toHaveBeenCalledWith('1');
      expect(store.feedbackMessage).toBe('Profesor eliminado correctamente');
      expect(listSpy).toHaveBeenCalled();
    });

    it('deleteTeacher retrocede de página si se borra el último profesor de una página > 1', async () => {
      const store = useTeachersStore();
      store.items = [{ id: '10', nombre: 'Último Profesor' }]; // Solo 1 elemento en la pág 2
      store.page = 2;
      store.total = 6;

      vi.spyOn(teacherService, 'remove').mockResolvedValue({ message: 'Eliminado' });
      const listSpy = vi.spyOn(teacherService, 'list').mockResolvedValue({
        profesores: [{ id: '1', nombre: 'P1' }, { id: '2', nombre: 'P2' }],
        total: 5,
        page: 1,
        limit: 6
      });

      await store.deleteTeacher('10');

      expect(store.page).toBe(1); // Retrocedió automáticamente
      expect(listSpy).toHaveBeenCalledWith({ page: 1, limit: 6 });
    });

    it('deleteTeacher maneja errores del backend sin corromper el store', async () => {
      const store = useTeachersStore();
      store.items = [{ id: '1', nombre: 'Profesor' }];

      vi.spyOn(teacherService, 'remove').mockRejectedValue(new Error('No autorizado o sesión expirada'));

      await expect(store.deleteTeacher('1')).rejects.toThrow();

      expect(store.saveError).toBe('No autorizado o sesión expirada');
      expect(store.saving).toBe(false);
    });

    it('deleteTeacher limpia selectedTeacher si coincide con el profesor borrado', async () => {
      const store = useTeachersStore();
      store.selectedTeacher = { id: '1', nombre: 'Profesor' };
      store.selectedTeacherId = '1';

      vi.spyOn(teacherService, 'remove').mockResolvedValue({ message: 'Eliminado' });
      vi.spyOn(teacherService, 'list').mockResolvedValue({ profesores: [], total: 0 });

      await store.deleteTeacher('1');

      expect(store.selectedTeacher).toBeNull();
      expect(store.selectedTeacherId).toBeNull();
    });
  });

  describe('Componentes - Lógica de TeacherList y TeacherDetail', () => {
    beforeEach(() => {
      globalThis.confirm = vi.fn();
    });

    it('TeacherList maneja confirmDelete con confirm cancelado', async () => {
      const TeacherListModule = await import('../src/components/TeacherList.vue');
      const TeacherList = TeacherListModule.default;

      globalThis.confirm.mockReturnValue(false);
      const deleteTeacherSpy = vi.fn();

      const ctx = {
        teachersStore: { deleteTeacher: deleteTeacherSpy },
        formatTeacherName: () => 'Juan Pérez'
      };

      await TeacherList.methods.confirmDelete.call(ctx, { id: '1', nombre: 'Juan Pérez' });

      expect(globalThis.confirm).toHaveBeenCalled();
      expect(deleteTeacherSpy).not.toHaveBeenCalled();
    });

    it('TeacherList maneja confirmDelete con confirm aceptado', async () => {
      const TeacherListModule = await import('../src/components/TeacherList.vue');
      const TeacherList = TeacherListModule.default;

      globalThis.confirm.mockReturnValue(true);
      const deleteTeacherSpy = vi.fn().mockResolvedValue();

      const ctx = {
        teachersStore: { deleteTeacher: deleteTeacherSpy },
        formatTeacherName: () => 'Juan Pérez'
      };

      await TeacherList.methods.confirmDelete.call(ctx, { id: '1', nombre: 'Juan Pérez' });

      expect(globalThis.confirm).toHaveBeenCalled();
      expect(deleteTeacherSpy).toHaveBeenCalledWith('1');
    });

    it('TeacherDetail confirmDelete emite delete-success tras borrado confirmado', async () => {
      const TeacherDetailModule = await import('../src/components/TeacherDetail.vue');
      const TeacherDetail = TeacherDetailModule.default;

      globalThis.confirm.mockReturnValue(true);
      const deleteTeacherSpy = vi.fn().mockResolvedValue();
      const emitSpy = vi.fn();

      const ctx = {
        teachersStore: {
          selectedTeacher: { id: '5', nombre: 'Laura' },
          deleteTeacher: deleteTeacherSpy
        },
        formatName: () => 'Laura',
        $emit: emitSpy
      };

      await TeacherDetail.methods.confirmDelete.call(ctx);

      expect(globalThis.confirm).toHaveBeenCalled();
      expect(deleteTeacherSpy).toHaveBeenCalledWith('5');
      expect(emitSpy).toHaveBeenCalledWith('delete-success');
    });
  });
});
