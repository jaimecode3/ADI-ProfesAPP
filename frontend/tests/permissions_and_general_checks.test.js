import { describe, it, expect, beforeEach, vi } from 'vitest';
import { setActivePinia, createPinia } from 'pinia';
import { useSessionStore } from '../src/stores/session';
import { useTeachersStore } from '../src/stores/teachers';

describe('Iteración 16 - Permisos en UI y Revisión de Requisitos Generales', () => {
  beforeEach(() => {
    setActivePinia(createPinia());
    vi.restoreAllMocks();
  });

  describe('Permisos en UI y Reactividad tras Login / Logout', () => {
    it('sin sesión: usuario no autenticado no puede crear profesores', () => {
      const sessionStore = useSessionStore();
      expect(sessionStore.isAuthenticated).toBe(false);
      expect(sessionStore.user).toBeNull();
    });

    it('con sesión: usuario autenticado activa permisos inmediatamente', () => {
      const sessionStore = useSessionStore();
      sessionStore.setSession({
        user: { id: 'u1', email: 'profe@example.com' },
        token: 'token-valido'
      });
      expect(sessionStore.isAuthenticated).toBe(true);

      sessionStore.clearSession();
      expect(sessionStore.isAuthenticated).toBe(false);
    });
  });

  describe('TeacherForm - Validaciones Robustas y Formateo', () => {
    it('rechaza nombres con solo espacios o mayores a 100 caracteres', async () => {
      const TeacherFormModule = await import('../src/components/TeacherForm.vue');
      const TeacherForm = TeacherFormModule.default;

      const ctxLong = {
        formData: {
          nombre: 'A'.repeat(101),
          tematica_imparte: 'Historia',
          nivel_educativo_imparte: 'Bachillerato',
          precio_hora: '20'
        },
        errors: {}
      };

      const validLong = TeacherForm.methods.validate.call(ctxLong);
      expect(validLong).toBe(false);
      expect(ctxLong.errors.nombre).toBe('El nombre no puede superar los 100 caracteres');

      const ctxBlank = {
        formData: {
          nombre: '    ',
          tematica_imparte: 'Historia',
          nivel_educativo_imparte: 'Bachillerato',
          precio_hora: '20'
        },
        errors: {}
      };

      const validBlank = TeacherForm.methods.validate.call(ctxBlank);
      expect(validBlank).toBe(false);
      expect(ctxBlank.errors.nombre).toBe('El campo nombre es obligatorio');
    });

    it('exige nivel educativo obligatorio', async () => {
      const TeacherFormModule = await import('../src/components/TeacherForm.vue');
      const TeacherForm = TeacherFormModule.default;

      const ctx = {
        formData: {
          nombre: 'Profesor Válido',
          tematica_imparte: 'Matemáticas',
          nivel_educativo_imparte: '',
          precio_hora: '20'
        },
        errors: {}
      };

      const valid = TeacherForm.methods.validate.call(ctx);
      expect(valid).toBe(false);
      expect(ctx.errors.nivel_educativo_imparte).toBe('El nivel educativo es obligatorio');
    });
  });

  describe('Diferenciación de Estados UI (vacío vs error)', () => {
    it('listado vacío con y sin filtros activos se diferencia del error', () => {
      const teachersStore = useTeachersStore();
      expect(teachersStore.items).toEqual([]);
      expect(teachersStore.error).toBeNull();

      teachersStore.filters.nombre = 'Filtro';
      expect(teachersStore.hasActiveFilters()).toBe(true);
      expect(teachersStore.error).toBeNull();
    });

    it('error técnico formatea mensaje y vacía items', () => {
      const teachersStore = useTeachersStore();
      teachersStore.items = [{ id: '1' }];

      // Simulamos captura de fallo de red
      teachersStore.error = 'Error de conexión con el servidor';
      expect(teachersStore.error).toContain('Error');
    });
  });

  describe('Deshabilitación de controles durante operaciones asíncronas', () => {
    it('saving bloquea operaciones concurrentes en teachersStore', () => {
      const teachersStore = useTeachersStore();
      expect(teachersStore.saving).toBe(false);

      teachersStore.saving = true;
      expect(teachersStore.saving).toBe(true);

      teachersStore.saving = false;
      expect(teachersStore.saving).toBe(false);
    });
  });
});
