import { describe, it, expect, beforeEach, vi } from 'vitest';
import { setActivePinia, createPinia } from 'pinia';
import { useTeachersStore } from '../src/stores/teachers';
import teacherService from '../src/services/teacherService';

describe('Iteración 13 - Listado y Detalle de Profesores', () => {
  beforeEach(() => {
    setActivePinia(createPinia());
    vi.restoreAllMocks();
  });

  describe('useTeachersStore', () => {
    it('estado inicial correcto para listado y detalle', () => {
      const store = useTeachersStore();
      expect(store.items).toEqual([]);
      expect(store.total).toBe(0);
      expect(store.page).toBe(1);
      expect(store.limit).toBe(5);
      expect(store.totalPages).toBe(1);
      expect(store.loading).toBe(false);
      expect(store.error).toBeNull();
      expect(store.selectedTeacher).toBeNull();
      expect(store.selectedTeacherId).toBeNull();
      expect(store.detailLoading).toBe(false);
      expect(store.detailError).toBeNull();
    });

    it('fetchTeachers actualiza items, total, totalPages y resetea loading/error en éxito', async () => {
      const store = useTeachersStore();
      const mockData = {
        profesores: [
          { id: '1', nombre: 'Ana', apellidos: 'López', materias: ['Matemáticas'] },
          { id: '2', nombre: 'Carlos', apellidos: 'García', materias: ['Física'] }
        ],
        total: 12,
        page: 2,
        limit: 5
      };

      vi.spyOn(teacherService, 'list').mockResolvedValue(mockData);

      const promise = store.fetchTeachers(2);
      expect(store.loading).toBe(true);
      expect(store.error).toBeNull();

      await promise;

      expect(store.loading).toBe(false);
      expect(store.items).toEqual(mockData.profesores);
      expect(store.total).toBe(12);
      expect(store.page).toBe(2);
      expect(store.totalPages).toBe(3); // ceil(12 / 5) = 3
    });

    it('fetchTeachers gestiona array directo de profesores', async () => {
      const store = useTeachersStore();
      const mockList = [
        { id: '1', nombre: 'Ana' },
        { id: '2', nombre: 'Carlos' }
      ];

      vi.spyOn(teacherService, 'list').mockResolvedValue(mockList);

      await store.fetchTeachers(1);

      expect(store.loading).toBe(false);
      expect(store.items).toEqual(mockList);
      expect(store.total).toBe(2);
      expect(store.totalPages).toBe(1);
    });

    it('fetchTeachers maneja fallos de red o errores del backend', async () => {
      const store = useTeachersStore();
      vi.spyOn(teacherService, 'list').mockRejectedValue(new Error('Fallo de conexión con el backend'));

      await store.fetchTeachers(1);

      expect(store.loading).toBe(false);
      expect(store.items).toEqual([]);
      expect(store.error).toBe('Fallo de conexión con el backend');
    });

    it('fetchTeacherById actualiza selectedTeacher y detailLoading en éxito', async () => {
      const store = useTeachersStore();
      const mockTeacher = {
        id: 't-100',
        nombre: 'Beatriz',
        apellidos: 'Sánchez',
        biografia: 'Doctora en Química con 10 años de experiencia',
        nivel_educativo: 'Bachillerato',
        materias: ['Química'],
        precio_hora: 25
      };

      vi.spyOn(teacherService, 'get').mockResolvedValue(mockTeacher);

      const promise = store.fetchTeacherById('t-100');
      expect(store.detailLoading).toBe(true);
      expect(store.selectedTeacherId).toBe('t-100');
      expect(store.detailError).toBeNull();

      await promise;

      expect(store.detailLoading).toBe(false);
      expect(store.selectedTeacher).toEqual(mockTeacher);
    });

    it('fetchTeacherById maneja errores de 404 o red en detalle', async () => {
      const store = useTeachersStore();
      vi.spyOn(teacherService, 'get').mockRejectedValue({
        status: 404,
        message: 'Profesor no encontrado'
      });

      await store.fetchTeacherById('inexistente');

      expect(store.detailLoading).toBe(false);
      expect(store.selectedTeacher).toBeNull();
      expect(store.detailError).toBe('Profesor no encontrado');
    });

    it('clearSelectedTeacher limpia el detalle y preserva la página del listado', async () => {
      const store = useTeachersStore();
      store.page = 3;
      store.selectedTeacher = { id: '1', nombre: 'Ana' };
      store.selectedTeacherId = '1';
      store.detailError = 'Algún error previo';

      store.clearSelectedTeacher();

      expect(store.selectedTeacher).toBeNull();
      expect(store.selectedTeacherId).toBeNull();
      expect(store.detailError).toBeNull();
      expect(store.page).toBe(3); // La página del listado permanece intacta
    });
  });

  describe('Componente TeacherList - Lógica de presentación y eventos', () => {
    it('formatea nombre completo y materias correctamente', async () => {
      const TeacherListModule = await import('../src/components/TeacherList.vue');
      const TeacherList = TeacherListModule.default;

      const teacher1 = { nombre: 'María', apellidos: 'Pérez', materias: ['Inglés', 'Francés'] };
      const teacher2 = { usuario: 'user_juan', materias: 'Historia, Filosofía' };
      const teacher3 = { materia: 'Biología' };

      expect(TeacherList.methods.formatTeacherName(teacher1)).toBe('María Pérez');
      expect(TeacherList.methods.formatTeacherName(teacher2)).toBe('user_juan');

      expect(TeacherList.methods.getSubjectsList(teacher1)).toEqual(['Inglés', 'Francés']);
      expect(TeacherList.methods.getSubjectsList(teacher2)).toEqual(['Historia', 'Filosofía']);
      expect(TeacherList.methods.getSubjectsList(teacher3)).toEqual(['Biología']);
    });
  });

  describe('Componente TeacherDetail - Lógica y acciones', () => {
    it('formatea nombre y extrae materias para el detalle', async () => {
      const TeacherDetailModule = await import('../src/components/TeacherDetail.vue');
      const TeacherDetail = TeacherDetailModule.default;

      const detail = {
        nombre: 'Laura',
        apellidos: 'Gómez',
        biografia: 'Ingeniera de software',
        materias: ['Programación', 'Bases de Datos']
      };

      expect(TeacherDetail.methods.formatName(detail)).toBe('Laura Gómez');
      expect(TeacherDetail.methods.getSubjectsList(detail)).toEqual(['Programación', 'Bases de Datos']);
    });
  });
});
