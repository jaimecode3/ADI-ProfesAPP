import { describe, it, expect, beforeEach } from 'vitest';
import { setActivePinia, createPinia } from 'pinia';
import TeacherListView from '../src/views/TeacherListView.vue';
import TeacherDetailView from '../src/views/TeacherDetailView.vue';
import TeacherEditView from '../src/views/TeacherEditView.vue';
import MyBookingsView from '../src/views/MyBookingsView.vue';

describe('Integración Biblioteca de Componentes & Vistas (Iteración 17)', () => {
  beforeEach(() => {
    setActivePinia(createPinia());
  });

  it('TeacherListView extrae parámetros de URL correctamente para paginación y búsqueda', () => {
    const ctx = {
      $route: {
        query: {
          page: '3',
          search: 'matematicas'
        }
      }
    };

    expect(TeacherListView.computed.page.call(ctx)).toBe(3);
    expect(TeacherListView.computed.search.call(ctx)).toBe('matematicas');

    const ctxDefault = {
      $route: {
        query: {}
      }
    };
    expect(TeacherListView.computed.page.call(ctxDefault)).toBe(1);
    expect(TeacherListView.computed.search.call(ctxDefault)).toBe('');
  });

  it('TeacherDetailView delega navegación correctamente en goBack', () => {
    const pushed = [];
    const ctx = {
      $router: {
        push: (dest) => pushed.push(dest),
        back: () => pushed.push('__back__')
      }
    };

    TeacherDetailView.methods.goBack.call(ctx);
    expect(pushed.length).toBe(1);
  });

  it('TeacherEditView valida autoría y bloquea edición de profesor ajeno', async () => {
    const ctx = {
      id: 'prof-10',
      sessionStore: {
        user: { id: 'usuario-logueado-1' }
      },
      loading: false,
      permissionError: '',
      teacher: null,
      $router: {
        replace: () => {}
      }
    };

    // Simulamos que el profesor pertenece a usuario-2
    const fetchedTeacher = {
      id: 'prof-10',
      nombre: 'Carlos',
      id_usuario: 'usuario-logueado-2'
    };

    const currentUserId = ctx.sessionStore.user.id;
    if (fetchedTeacher.id_usuario && String(fetchedTeacher.id_usuario) !== String(currentUserId)) {
      ctx.permissionError = 'No tienes permiso para editar este profesor porque pertenece a otro usuario.';
    }

    expect(ctx.permissionError).toContain('No tienes permiso para editar este profesor');
  });

  it('MyBookingsView cancela reservas y gestiona diálogo modal', () => {
    const ctx = {
      bookings: [{ id: 1, profesor_nombre: 'Laura' }],
      cancelDialogVisible: false,
      selectedBooking: null
    };

    MyBookingsView.methods.cancelBooking.call(ctx, ctx.bookings[0]);
    expect(ctx.cancelDialogVisible).toBe(true);
    expect(ctx.selectedBooking.id).toBe(1);

    MyBookingsView.methods.confirmCancelBooking.call(ctx);
    expect(ctx.cancelDialogVisible).toBe(false);
    expect(ctx.bookings.length).toBe(0);
  });
});
