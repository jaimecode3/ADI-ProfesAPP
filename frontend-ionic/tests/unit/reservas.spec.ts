import { createPinia, setActivePinia } from 'pinia';
import { beforeEach, describe, expect, test, vi } from 'vitest';

import reservaService from '@/services/reservaService';
import teacherService from '@/services/teacherService';
import { useReservasStore } from '@/stores/reservas';
import { useTeachersStore } from '@/stores/teachers';

vi.mock('@/services/reservaService', () => ({
  default: { list: vi.fn(), create: vi.fn(), cancel: vi.fn() },
}));
vi.mock('@/services/teacherService', () => ({
  default: {
    list: vi.fn(),
    search: vi.fn(),
    get: vi.fn(),
    getSlots: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    remove: vi.fn(),
  },
}));

const reserva = (id, idProfesor = 'prof-1') => ({
  id,
  id_profesor: idProfesor,
  id_disponibilidad: `slot-${id}`,
  fecha_hora_inicio: '2026-12-20T09:00:00',
  fecha_hora_fin: '2026-12-20T10:00:00',
});

describe('reservas store (it. 27)', () => {
  beforeEach(() => {
    setActivePinia(createPinia());
    vi.resetAllMocks();
  });

  test('fetchMyReservas enriquece nombre/fecha y pagina en cliente con visibleItems/hasMore', async () => {
    const teachers = useTeachersStore();
    teachers.items = [{ id: 'prof-1', nombre: 'Ana', apellido: 'Gil' }];
    teacherService.get.mockResolvedValue({ profesor: { id: 'prof-2', nombre: 'Luis', apellido: 'Paz' } });
    teacherService.getSlots.mockResolvedValue([]);
    reservaService.list.mockResolvedValue([
      reserva('r1', 'prof-1'),
      reserva('r2', 'prof-2'),
      reserva('r3'),
      reserva('r4'),
      reserva('r5'),
      reserva('r6'),
      reserva('r7'),
    ]);
    const store = useReservasStore();
    await store.fetchMyReservas();
    expect(store.items).toHaveLength(7);
    expect(store.items[0].profesor_nombre).toBe('Ana Gil');
    // prof-2 no está en el listado cargado: nombre completado con get(id)
    expect(store.items[1].profesor_nombre).toBe('Luis Paz');
    expect(store.items[0].fecha).toContain('9:00-10:00');
    expect(store.visibleItems.map((r) => r.id)).toEqual(['r1', 'r2', 'r3', 'r4', 'r5', 'r6']);
    expect(store.hasMore).toBe(true);

    store.fetchNextReservasPage();
    expect(store.visibleItems.map((r) => r.id)).toEqual(['r1', 'r2', 'r3', 'r4', 'r5', 'r6', 'r7']);
    expect(store.hasMore).toBe(false);
  });

  test('refreshReservas ante error conserva items y página y propaga', async () => {
    const store = useReservasStore();
    store.items = [reserva('r1'), reserva('r2')];
    store.page = 1;
    reservaService.list.mockRejectedValue({ status: 0, message: 'sin red' });
    await expect(store.refreshReservas()).rejects.toMatchObject({ status: 0 });
    expect(store.items.map((r) => r.id)).toEqual(['r1', 'r2']);
    expect(store.page).toBe(1);
    expect(store.refreshing).toBe(false);
  });

  test('resetReservas limpia items, página y errores', async () => {
    const store = useReservasStore();
    store.items = [reserva('r1')];
    store.page = 3;
    store.hasMore = true;
    store.error = 'error';
    store.saveError = 'error';
    store.resetReservas();
    expect(store.items).toEqual([]);
    expect(store.visibleItems).toEqual([]);
    expect(store.page).toBe(1);
    expect(store.hasMore).toBe(false);
    expect(store.error).toBeNull();
    expect(store.saveError).toBeNull();
  });

  test('createReserva prepende enriquecida y quita la hora de teachers.slots', async () => {
    const teachers = useTeachersStore();
    teachers.items = [{ id: 'prof-1', nombre: 'Ana', apellido: 'Gil' }];
    teachers.slots = [
      { id: 's1', fecha_hora_inicio: '2026-12-20T09:00:00', fecha_hora_fin: '2026-12-20T10:00:00', disponible: true },
    ];
    teachers.slotsTeacherId = 'prof-1';
    reservaService.create.mockResolvedValue({
      id: 'r9',
      id_profesor: 'prof-1',
      id_disponibilidad: 's1',
      fecha_hora_inicio: '2026-12-20T09:00:00',
      fecha_hora_fin: '2026-12-20T10:00:00',
    });
    const store = useReservasStore();
    store.items = [{ id: 'r1' }];
    const created = await store.createReserva({ id_profesor: 'prof-1', id_disponibilidad: 's1' });
    expect(created.profesor_nombre).toBe('Ana Gil');
    expect(store.items[0].id).toBe('r9');
    expect(store.items[1].id).toBe('r1');
    expect(teachers.slots).toEqual([]);
  });

  test('cancelReserva quita el ítem y refresca slots si el profesor está en detalle', async () => {
    const teachers = useTeachersStore();
    teachers.slotsTeacherId = 'prof-1';
    teachers.slots = [];
    teacherService.getSlots.mockResolvedValue([{ id: 's1', disponible: true }]);
    reservaService.cancel.mockResolvedValue({ id: 'r1', id_profesor: 'prof-1' });
    const store = useReservasStore();
    store.items = [reserva('r1'), reserva('r2')];
    await store.cancelReserva('r1');
    expect(store.items.map((r) => r.id)).toEqual(['r2']);
    expect(teacherService.getSlots).toHaveBeenCalledWith('prof-1');
    expect(teachers.slots).toEqual([{ id: 's1', disponible: true }]);
  });

  test('crear/cancelar ante error propagan con saveError y no mutan', async () => {
    const store = useReservasStore();
    store.items = [reserva('r1')];
    reservaService.create.mockRejectedValue({ status: 0, message: 'sin red' });
    await expect(store.createReserva({ id_profesor: 'prof-1', id_disponibilidad: 'sx' })).rejects.toMatchObject({
      status: 0,
    });
    expect(store.items.map((r) => r.id)).toEqual(['r1']);
    expect(store.saveError).toBeTruthy();

    reservaService.cancel.mockRejectedValue({ status: 403, message: 'sin permiso' });
    await expect(store.cancelReserva('r1')).rejects.toMatchObject({ status: 403 });
    expect(store.items.map((r) => r.id)).toEqual(['r1']);
  });
});
