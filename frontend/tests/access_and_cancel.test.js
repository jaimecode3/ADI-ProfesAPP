import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';

describe('Cancelaciones y restricciones de acceso en UI', () => {
  let originalConfirm;

  beforeEach(() => {
    originalConfirm = globalThis.confirm;
  });

  afterEach(() => {
    if (originalConfirm === undefined) delete globalThis.confirm;
    else globalThis.confirm = originalConfirm;
    vi.restoreAllMocks();
  });

  describe('Cancelación de edición (TeacherForm)', () => {
    it('handleCancel emite cancel sin llamar al backend', async () => {
      const { default: TeacherForm } = await import('../src/components/TeacherForm.vue');
      const ctx = {
        teachersStore: { createTeacher: vi.fn(), updateTeacher: vi.fn() },
        $emit: vi.fn()
      };
      TeacherForm.methods.handleCancel.call(ctx);
      expect(ctx.$emit).toHaveBeenCalledWith('cancel');
      expect(ctx.teachersStore.createTeacher).not.toHaveBeenCalled();
      expect(ctx.teachersStore.updateTeacher).not.toHaveBeenCalled();
    });
  });

  describe('Cancelación de borrado en detalle (TeacherDetail)', () => {
    it('si se rechaza la confirmación no se borra y el profesor sigue seleccionado', async () => {
      const { default: TeacherDetail } = await import('../src/components/TeacherDetail.vue');
      globalThis.confirm = () => false;
      const ctx = {
        deleteDialogVisible: true,
        teacherToDeleteName: 'Ana López',
        teachersStore: {
          selectedTeacher: { id: 't1', nombre: 'Ana' },
          saving: false,
          deleteTeacher: vi.fn()
        },
        $emit: vi.fn()
      };
      await TeacherDetail.methods.confirmDelete.call(ctx);
      expect(ctx.teachersStore.deleteTeacher).not.toHaveBeenCalled();
      expect(ctx.$emit).not.toHaveBeenCalledWith('delete-success');
      expect(ctx.teachersStore.selectedTeacher).toEqual({ id: 't1', nombre: 'Ana' });
    });
  });

  describe('Restricción por dueño: botones editar/borrar', () => {
    it('TeacherDetail.canModify: anónimo false, dueño true, ajeno false, sin dueño true', async () => {
      const { default: TeacherDetail } = await import('../src/components/TeacherDetail.vue');
      const canModify = TeacherDetail.computed.canModify.call.bind(TeacherDetail.computed.canModify);
      const base = { teachersStore: { selectedTeacher: { id: 't1', id_usuario: 'u1' } } };
      expect(canModify({ ...base, sessionStore: { isAuthenticated: false, user: null } })).toBe(false);
      expect(canModify({ ...base, sessionStore: { isAuthenticated: true, user: { id: 'u1' } } })).toBe(true);
      expect(canModify({ ...base, sessionStore: { isAuthenticated: true, user: { id: 'u2' } } })).toBe(false);
      expect(canModify({
        teachersStore: { selectedTeacher: { id: 't1' } },
        sessionStore: { isAuthenticated: true, user: { id: 'u2' } }
      })).toBe(true);
    });

    it('TeacherList.canModifyTeacher: anónimo false, dueño true, ajeno false', async () => {
      const { default: TeacherList } = await import('../src/components/TeacherList.vue');
      const ctxOwner = { sessionStore: { isAuthenticated: true, user: { id: 'u1' } } };
      const ctxOther = { sessionStore: { isAuthenticated: true, user: { id: 'u2' } } };
      const ctxAnon = { sessionStore: { isAuthenticated: false, user: null } };
      const teacher = { id: 't1', id_usuario: 'u1' };
      expect(TeacherList.methods.canModifyTeacher.call(ctxOwner, teacher)).toBe(true);
      expect(TeacherList.methods.canModifyTeacher.call(ctxOther, teacher)).toBe(false);
      expect(TeacherList.methods.canModifyTeacher.call(ctxAnon, teacher)).toBe(false);
      expect(TeacherList.methods.canModifyTeacher.call(ctxOwner, null)).toBe(false);
    });
  });

  describe('Límites de materias, nivel y descripción (TeacherForm.validate)', () => {
    function baseCtx(overrides = {}) {
      return {
        formData: {
          nombre: 'Elena',
          tematica_imparte: 'Inglés',
          nivel_educativo_imparte: 'Secundaria',
          biografia: 'Bio corta',
          precio_hora: '18',
          ...overrides
        },
        errors: { nombre: null, tematica_imparte: null, nivel_educativo_imparte: null, biografia: null, precio_hora: null }
      };
    }

    it('rechaza más de 5 materias y acepta 5', async () => {
      const { default: TeacherForm } = await import('../src/components/TeacherForm.vue');
      const bad = baseCtx({ tematica_imparte: 'A, B, C, D, E, F' });
      expect(TeacherForm.methods.validate.call(bad)).toBe(false);
      expect(bad.errors.tematica_imparte).toBe('Se permite un máximo de 5 materias impartidas');
      const ok = baseCtx({ tematica_imparte: 'A, B, C, D, E' });
      expect(TeacherForm.methods.validate.call(ok)).toBe(true);
    });

    it('rechaza nivel educativo de más de 30 caracteres y acepta 30', async () => {
      const { default: TeacherForm } = await import('../src/components/TeacherForm.vue');
      const bad = baseCtx({ nivel_educativo_imparte: 'x'.repeat(31) });
      expect(TeacherForm.methods.validate.call(bad)).toBe(false);
      expect(bad.errors.nivel_educativo_imparte).toBe('El nivel educativo no puede superar los 30 caracteres');
      const ok = baseCtx({ nivel_educativo_imparte: 'x'.repeat(30) });
      expect(TeacherForm.methods.validate.call(ok)).toBe(true);
    });

    it('rechaza descripción de más de 100 caracteres y acepta 100', async () => {
      const { default: TeacherForm } = await import('../src/components/TeacherForm.vue');
      const bad = baseCtx({ biografia: 'y'.repeat(101) });
      expect(TeacherForm.methods.validate.call(bad)).toBe(false);
      expect(bad.errors.biografia).toBe('La descripción no puede superar los 100 caracteres');
      const ok = baseCtx({ biografia: 'y'.repeat(100) });
      expect(TeacherForm.methods.validate.call(ok)).toBe(true);
    });
  });
});
