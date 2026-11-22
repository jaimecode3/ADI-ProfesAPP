import { describe, it, expect, beforeEach, vi } from 'vitest';
import { setActivePinia, createPinia } from 'pinia';
import { useTeachersStore } from '../src/stores/teachers';
import teacherService from '../src/services/teacherService';

describe('Iteración 14 - Crear y Editar Profesores', () => {
  beforeEach(() => {
    setActivePinia(createPinia());
    vi.restoreAllMocks();
  });

  describe('useTeachersStore - createTeacher y updateTeacher', () => {
    it('estado inicial incluye flags de guardado y feedback', () => {
      const store = useTeachersStore();
      expect(store.saving).toBe(false);
      expect(store.saveError).toBeNull();
      expect(store.feedbackMessage).toBeNull();
    });

    it('createTeacher llama a teacherService.create, añade el profesor al listado y actualiza feedback', async () => {
      const store = useTeachersStore();
      store.items = [{ id: '1', nombre: 'Profesor Existente' }];
      store.total = 1;

      const newTeacherData = {
        nombre: 'Nuevo',
        apellido: 'Docente',
        tematica_imparte: 'Matemáticas',
        precio_hora: 25
      };

      const createdResponse = {
        profesor: { id: '2', ...newTeacherData }
      };

      vi.spyOn(teacherService, 'create').mockResolvedValue(createdResponse);

      const promise = store.createTeacher(newTeacherData);
      expect(store.saving).toBe(true);
      expect(store.saveError).toBeNull();

      const result = await promise;

      expect(store.saving).toBe(false);
      expect(result).toEqual(createdResponse.profesor);
      expect(store.items.length).toBe(2);
      expect(store.items[0]).toEqual(createdResponse.profesor);
      expect(store.total).toBe(2);
      expect(store.feedbackMessage).toBe('Profesor creado correctamente');
    });

    it('createTeacher captura errores y actualiza saveError', async () => {
      const store = useTeachersStore();
      vi.spyOn(teacherService, 'create').mockRejectedValue(new Error('Error de validación en el servidor'));

      await expect(store.createTeacher({ nombre: 'X' })).rejects.toThrow();

      expect(store.saving).toBe(false);
      expect(store.saveError).toBe('Error de validación en el servidor');
      expect(store.feedbackMessage).toBeNull();
    });

    it('updateTeacher llama a teacherService.update, actualiza items y selectedTeacher', async () => {
      const store = useTeachersStore();
      store.items = [
        { id: '1', nombre: 'Antiguo Nombre', precio_hora: 20 },
        { id: '2', nombre: 'Otro Profesor', precio_hora: 15 }
      ];
      store.selectedTeacher = { id: '1', nombre: 'Antiguo Nombre', precio_hora: 20 };

      const updateData = { nombre: 'Nombre Actualizado', precio_hora: 30 };
      const updatedResponse = {
        profesor: { id: '1', nombre: 'Nombre Actualizado', precio_hora: 30 }
      };

      vi.spyOn(teacherService, 'update').mockResolvedValue(updatedResponse);

      const promise = store.updateTeacher('1', updateData);
      expect(store.saving).toBe(true);

      const result = await promise;

      expect(store.saving).toBe(false);
      expect(result).toEqual(updatedResponse.profesor);
      expect(store.selectedTeacher.nombre).toBe('Nombre Actualizado');
      expect(store.selectedTeacher.precio_hora).toBe(30);
      expect(store.items[0].nombre).toBe('Nombre Actualizado');
      expect(store.items[1].nombre).toBe('Otro Profesor'); // El otro profesor no se muta
      expect(store.feedbackMessage).toBe('Profesor actualizado correctamente');
    });

    it('updateTeacher captura errores y actualiza saveError', async () => {
      const store = useTeachersStore();
      vi.spyOn(teacherService, 'update').mockRejectedValue({ message: 'No tienes permisos para editar' });

      await expect(store.updateTeacher('1', { nombre: 'Test' })).rejects.toBeDefined();

      expect(store.saving).toBe(false);
      expect(store.saveError).toBe('No tienes permisos para editar');
    });

    it('clearFeedback resetea feedbackMessage y saveError', () => {
      const store = useTeachersStore();
      store.feedbackMessage = 'Éxito';
      store.saveError = 'Error previo';

      store.clearFeedback();

      expect(store.feedbackMessage).toBeNull();
      expect(store.saveError).toBeNull();
    });
  });

  describe('Componente TeacherForm - Lógica de inicialización y validación', () => {
    it('detecta modo edición y precarga valores correctamente', async () => {
      const TeacherFormModule = await import('../src/components/TeacherForm.vue');
      const TeacherForm = TeacherFormModule.default;

      const mockTeacher = {
        id: '123',
        nombre: 'Carlos',
        apellido: 'Ruiz',
        materias: ['Física', 'Química'],
        nivel_educativo_imparte: 'Bachillerato',
        precio_hora: 22,
        biografia: 'Profesor con experiencia'
      };

      const wrapperContext = {
        teacher: mockTeacher,
        isEditMode: true,
        formData: {
          nombre: '',
          apellido: '',
          tematica_imparte: '',
          nivel_educativo_imparte: '',
          precio_hora: '',
          biografia: ''
        }
      };

      TeacherForm.methods.initForm.call(wrapperContext);

      expect(wrapperContext.formData.nombre).toBe('Carlos');
      expect(wrapperContext.formData.apellido).toBe('Ruiz');
      expect(wrapperContext.formData.tematica_imparte).toBe('Física, Química');
      expect(wrapperContext.formData.precio_hora).toBe('22');
      expect(wrapperContext.formData.biografia).toBe('Profesor con experiencia');
    });

    it('validate() falla si nombre o temática están vacíos o precio_hora es negativo', async () => {
      const TeacherFormModule = await import('../src/components/TeacherForm.vue');
      const TeacherForm = TeacherFormModule.default;

      const ctx = {
        formData: {
          nombre: '',
          tematica_imparte: '',
          precio_hora: '-5'
        },
        errors: {
          nombre: null,
          tematica_imparte: null,
          precio_hora: null
        }
      };

      const isValid = TeacherForm.methods.validate.call(ctx);

      expect(isValid).toBe(false);
      expect(ctx.errors.nombre).toBe('El campo nombre es obligatorio');
      expect(ctx.errors.tematica_imparte).toBe('El área o temática de enseñanza es obligatoria');
      expect(ctx.errors.precio_hora).toBe('El precio por hora debe ser un número mayor o igual a 0');
    });

    it('validate() tiene éxito con campos obligatorios completos y precio válido', async () => {
      const TeacherFormModule = await import('../src/components/TeacherForm.vue');
      const TeacherForm = TeacherFormModule.default;

      const ctx = {
        formData: {
          nombre: 'Elena',
          tematica_imparte: 'Inglés',
          nivel_educativo_imparte: 'Secundaria',
          precio_hora: '18'
        },
        errors: {
          nombre: null,
          tematica_imparte: null,
          nivel_educativo_imparte: null,
          precio_hora: null
        }
      };

      const isValid = TeacherForm.methods.validate.call(ctx);

      expect(isValid).toBe(true);
      expect(ctx.errors.nombre).toBeNull();
      expect(ctx.errors.tematica_imparte).toBeNull();
      expect(ctx.errors.nivel_educativo_imparte).toBeNull();
      expect(ctx.errors.precio_hora).toBeNull();
    });
  });
});
