import { describe, it, expect, beforeEach, vi } from 'vitest';
import { setActivePinia, createPinia } from 'pinia';
import http from '../src/services/http';
import reservaService from '../src/services/reservaService';
import teacherService from '../src/services/teacherService';
import { useReservasStore } from '../src/stores/reservas';
import { useTeachersStore } from '../src/stores/teachers';

describe('Iteración 18 - Reservas con profesor', () => {
  beforeEach(() => {
    setActivePinia(createPinia());
    vi.restoreAllMocks();
  });

  describe('reservaService', () => {
    it('list() llama a GET /api/reservas con token (vía interceptor http)', async () => {
      const spy = vi.spyOn(http, 'get').mockResolvedValue([]);
      await reservaService.list();
      expect(spy).toHaveBeenCalledWith('/reservas');
    });
    it('create() llama a POST /api/reservas con id_profesor e id_disponibilidad', async () => {
      const spy = vi.spyOn(http, 'post').mockResolvedValue({ id: 'r1' });
      await reservaService.create({ id_profesor: 'prof-1', id_disponibilidad: 'disp-1' });
      expect(spy).toHaveBeenCalledWith('/reservas', { id_profesor: 'prof-1', id_disponibilidad: 'disp-1' });
    });
    it('cancel() llama a DELETE /api/reservas/:id', async () => {
      const spy = vi.spyOn(http, 'delete').mockResolvedValue({ id: 'r1' });
      await reservaService.cancel('r1');
      expect(spy).toHaveBeenCalledWith('/reservas/r1');
    });
  });

  describe('reservasStore', () => {
    it('fetchMyReservas enriquece con nombre de profesor y fecha/hora del slot', async () => {
      const tStore = useTeachersStore();
      tStore.items = [{ id: 'prof-1', nombre: 'Ana', apellidos: 'López' }];
      vi.spyOn(reservaService, 'list').mockResolvedValue([
        { id: 'r1', id_profesor: 'prof-1', id_disponibilidad: 'disp-1', estado: 'pendiente' }
      ]);
      vi.spyOn(teacherService, 'getSlots').mockResolvedValue([
        { id: 'disp-1', fecha_hora_inicio: '2026-12-01T10:00:00.000Z', fecha_hora_fin: '2026-12-01T11:00:00.000Z', disponible: false }
      ]);
      const store = useReservasStore();
      await store.fetchMyReservas();
      expect(store.loading).toBe(false);
      expect(store.items).toHaveLength(1);
      expect(store.items[0].profesor_nombre).toBe('Ana López');
      expect(store.items[0].fecha).toContain('2026');
    });

    it('createReserva añade al estado y quita el slot del teachersStore', async () => {
      const tStore = useTeachersStore();
      tStore.items = [{ id: 'prof-1', nombre: 'Ana', apellidos: 'López' }];
      tStore.slots = [{ id: 'disp-1', disponible: true, fecha_hora_inicio: '2026-12-01T10:00:00.000Z', fecha_hora_fin: '2026-12-01T11:00:00.000Z' }];
      tStore.slotsTeacherId = 'prof-1';
      vi.spyOn(reservaService, 'create').mockResolvedValue({ id: 'r1', id_profesor: 'prof-1', id_disponibilidad: 'disp-1' });
      const store = useReservasStore();
      const created = await store.createReserva({ id_profesor: 'prof-1', id_disponibilidad: 'disp-1' });
      expect(store.saving).toBe(false);
      expect(store.items).toHaveLength(1);
      expect(created.profesor_nombre).toBe('Ana López');
      expect(tStore.slots.find((s) => s.id === 'disp-1')).toBeUndefined();
    });

    it('cancelReserva elimina la reserva al confirmar', async () => {
      vi.spyOn(reservaService, 'cancel').mockResolvedValue({ id: 'r1', id_profesor: 'prof-1' });
      const store = useReservasStore();
      store.items = [{ id: 'r1', id_profesor: 'prof-1' }];
      await store.cancelReserva('r1');
      expect(store.items).toHaveLength(0);
      expect(reservaService.cancel).toHaveBeenCalledWith('r1');
    });

    it('mapea error 400 de slot ocupado/pasado como mensaje comprensible sin cambiar estado', async () => {
      vi.spyOn(reservaService, 'create').mockRejectedValue({ status: 400, message: 'El slot seleccionado no está disponible' });
      const store = useReservasStore();
      await expect(store.createReserva({ id_profesor: 'p', id_disponibilidad: 'd' })).rejects.toMatchObject({ status: 400 });
      expect(store.saveError).toBe('El slot seleccionado no está disponible');
      expect(store.items).toHaveLength(0);
    });

    it('usa las fechas incrustadas de la reserva sin depender del listado de slots', async () => {
      const tStore = useTeachersStore();
      tStore.items = [{ id: 'prof-1', nombre: 'Ana', apellidos: 'López' }];
      vi.spyOn(reservaService, 'list').mockResolvedValue([
        { id: 'r9', id_profesor: 'prof-1', id_disponibilidad: 'disp-9', estado: 'pendiente', fecha_hora_inicio: '2026-12-05T15:00:00.000Z', fecha_hora_fin: '2026-12-05T16:00:00.000Z' }
      ]);
      vi.spyOn(teacherService, 'getSlots').mockResolvedValue([]);
      const store = useReservasStore();
      await store.fetchMyReservas();
      expect(store.items[0].fecha).toMatch(/\d{1,2}:\d{2}-\d{1,2}:\d{2}/);
      expect(store.items[0].fecha).not.toContain('disp-9');
    });
  });

  describe('ReservaForm', () => {
    it('muestra error inline si se envía sin franja y no llama al backend', async () => {
      const M = (await import('../src/components/ReservaForm.vue')).default;
      const ctx = { selectedSlotId: '', fieldError: '', reservasStore: { saveError: null, saving: false, createReserva: vi.fn() }, $emit: vi.fn() };
      ctx.validate = M.methods.validate.bind(ctx);
      ctx.submitReserva = M.methods.submitReserva.bind(ctx);
      expect(ctx.validate()).toBe(false);
      expect(ctx.fieldError).toBe('La franja es obligatoria');
      await ctx.submitReserva();
      expect(ctx.reservasStore.createReserva).not.toHaveBeenCalled();
    });
    it('deshabilita mientras saving y emite reserva-success al crear', async () => {
      const { readFileSync } = await import('node:fs');
      const src = readFileSync(new URL('../src/components/ReservaForm.vue', import.meta.url), 'utf8');
      expect(src).toContain(':disabled="reservasStore.saving"');
      const M = (await import('../src/components/ReservaForm.vue')).default;
      const created = { id: 'r1' };
      const ctx = { selectedSlotId: 'disp-1', fieldError: '', teacherId: 'prof-1', reservasStore: { saveError: null, saving: false, createReserva: vi.fn().mockResolvedValue(created) }, $emit: vi.fn() };
      ctx.validate = M.methods.validate.bind(ctx);
      ctx.submitReserva = M.methods.submitReserva.bind(ctx);
      const out = await ctx.submitReserva();
      expect(out).toEqual(created);
      expect(ctx.$emit).toHaveBeenCalledWith('reserva-success', created);
    });
  });

  describe('formato compacto de franjas (fecha hora-hora)', () => {
    it('muestra la fecha una sola vez y horas sin segundos', async () => {
      const { formatSlotRange } = await import('../src/utils/formatSlot.js');
      const out = formatSlotRange({ fecha_hora_inicio: '2026-12-01T10:00:00.000Z', fecha_hora_fin: '2026-12-01T11:00:00.000Z' });
      expect(out).toMatch(/\d{1,2}:\d{2}-\d{1,2}:\d{2}/);
      expect(out).not.toMatch(/:\d{2}:\d{2}/);
      expect((out.match(/2026/g) || []).length).toBe(1);
      expect(formatSlotRange(null)).toBe('');
    });
  });

  describe('MyBookingsView', () => {
    it('expone loading/vacío/error+reintentar, botón Cancelar y modal de confirmación', async () => {
      const { readFileSync } = await import('node:fs');
      const src = readFileSync(new URL('../src/views/MyBookingsView.vue', import.meta.url), 'utf8');
      for (const id of ['bookings-loading', 'bookings-empty', 'bookings-error', 'btn-bookings-retry', 'btn-cancel-booking', 'cancel-confirm-dialog', 'shortId']) {
        expect(src).toContain(id);
      }
      const M = (await import('../src/views/MyBookingsView.vue')).default;
      // Abrir modal al pulsar Cancelar; Volver no llama al backend
      const ctx = { actionError: '', selectedBooking: null, cancelDialogVisible: false, reservasStore: { cancelReserva: vi.fn() } };
      M.methods.cancelBooking.call(ctx, { id: 'r1' });
      expect(ctx.cancelDialogVisible).toBe(true);
      expect(ctx.reservasStore.cancelReserva).not.toHaveBeenCalled();
      // Solo confirma al pulsar Confirmar
      ctx.selectedBooking = { id: 'r1' };
      ctx.cancelDialogVisible = true;
      await M.methods.confirmCancelBooking.call(ctx);
      expect(ctx.reservasStore.cancelReserva).toHaveBeenCalledWith('r1');
    });
  });
});
