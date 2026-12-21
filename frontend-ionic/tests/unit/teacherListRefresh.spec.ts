import { flushPromises, mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import { beforeEach, describe, expect, test, vi } from 'vitest';

vi.mock('@/services/teacherService', () => ({
  default: {
    list: vi.fn(),
    search: vi.fn(),
    get: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    remove: vi.fn(),
    getSlots: vi.fn(),
  },
}));
vi.mock('@/services/authService', () => ({ default: { login: vi.fn(), logout: vi.fn() } }));
vi.mock('@/services/reservaService', () => ({ default: { list: vi.fn(), create: vi.fn(), cancel: vi.fn() } }));
vi.mock('@ionic/vue', async (importOriginal) => {
  const actual: any = await importOriginal();
  return {
    ...actual,
    toastController: { create: vi.fn(async () => ({ present: vi.fn() })) },
    alertController: { create: vi.fn(async () => ({ present: vi.fn() })) },
  };
});

import TeacherDetailPage from '@/pages/TeacherDetailPage.vue';
import TeacherListPage from '@/pages/TeacherListPage.vue';
import teacherService from '@/services/teacherService';
import { useTeachersStore } from '@/stores/teachers';

const ionStub = { template: '<div><slot /><slot name="start" /><slot name="end" /></div>' };
const stubs = Object.fromEntries(
  [
    'IonPage',
    'IonHeader',
    'IonToolbar',
    'IonTitle',
    'IonButtons',
    'IonButton',
    'IonBackButton',
    'IonContent',
    'IonSearchbar',
    'IonChip',
    'IonLabel',
    'IonList',
    'IonItem',
    'IonSpinner',
    'IonCard',
    'IonCardHeader',
    'IonCardTitle',
    'IonCardSubtitle',
    'IonCardContent',
    'IonRefresher',
    'IonRefresherContent',
    'IonModal',
    'IonInput',
    'IonFab',
    'IonFabButton',
    'IonInfiniteScroll',
    'IonInfiniteScrollContent',
  ].map((n) => [n, ionStub]),
);

async function mountListSeeded() {
  const pinia = createPinia();
  setActivePinia(pinia);
  const store = useTeachersStore();
  store.items = [{ id: 1, nombre: 'Viejo', apellido: 'Uno' }];
  store.total = 1;
  const w: any = mount(TeacherListPage, {
    global: { plugins: [pinia], stubs, mocks: { $router: { push: vi.fn(), replace: vi.fn() } } },
  });
  await flushPromises();
  return { w, store };
}

describe('actualización del listado al volver (it. 29)', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    setActivePinia(createPinia());
  });

  test('crear reflejado en la lista cacheada (prepend, sin remontar)', async () => {
    const { w, store } = await mountListSeeded();
    (teacherService.create as any).mockResolvedValue({ profesor: { id: 9, nombre: 'Nuevo', apellido: 'Nueve' } });
    await store.createTeacher({ nombre: 'Nuevo' });
    await w.vm.$nextTick();
    expect(store.items.map((t: any) => t.id)).toEqual([9, 1]);
    expect(w.findAll('[data-testid="teacher-card"]')[0].text()).toContain('Nuevo Nueve');
  });

  test('editar reflejado en lista y detalle (merge)', async () => {
    const { w, store } = await mountListSeeded();
    store.selectedTeacher = { id: 1, nombre: 'Viejo' };
    (teacherService.update as any).mockResolvedValue({ profesor: { id: 1, nombre: 'Editado' } });
    await store.updateTeacher(1, { nombre: 'Editado' });
    await w.vm.$nextTick();
    expect(store.items[0].nombre).toBe('Editado');
    expect(store.selectedTeacher.nombre).toBe('Editado');
    expect(w.text()).toContain('Editado');
  });

  test('borrar reflejado en la lista cacheada', async () => {
    const { w, store } = await mountListSeeded();
    (teacherService.remove as any).mockResolvedValue({});
    await store.deleteTeacher(1);
    await w.vm.$nextTick();
    expect(store.items).toEqual([]);
    expect(w.find('[data-testid="teacher-card"]').exists()).toBe(false);
  });

  test('con filtros activos, crear recarga el resultado filtrado', async () => {
    const { store } = await mountListSeeded();
    store.filters = { nombre: 'x', materia: '', nivel_educativo: '' };
    (teacherService.search as any).mockResolvedValue({
      profesores: [{ id: 5, nombre: 'Filtrado' }],
      total: 1,
      page: 1,
      limit: 6,
    });
    (teacherService.create as any).mockResolvedValue({ profesor: { id: 9, nombre: 'Nuevo' } });
    await store.createTeacher({ nombre: 'Nuevo' });
    expect(teacherService.search).toHaveBeenCalled();
    expect(store.items.map((t: any) => t.id)).toEqual([5]);
  });

  test('detalle: ionViewWillEnter refetchea y muestra los datos editados al volver', async () => {
    (teacherService.get as any)
      .mockResolvedValueOnce({ profesor: { id: 1, nombre: 'Antes' } })
      .mockResolvedValueOnce({ profesor: { id: 1, nombre: 'Después' } });
    (teacherService.getSlots as any).mockResolvedValue([]);
    const pinia = createPinia();
    setActivePinia(pinia);
    const w: any = mount(TeacherDetailPage, {
      global: {
        plugins: [pinia],
        stubs,
        mocks: {
          $route: { params: { id: '1' }, path: '/tabs/teachers/1', fullPath: '/tabs/teachers/1' },
          $router: { push: vi.fn(), replace: vi.fn() },
        },
      },
    });
    await flushPromises();
    expect(useTeachersStore().selectedTeacher.nombre).toBe('Antes');
    w.vm.$options.ionViewWillEnter.call(w.vm);
    await flushPromises();
    expect(useTeachersStore().selectedTeacher.nombre).toBe('Después');
    expect(teacherService.get).toHaveBeenCalledTimes(2);
    await w.vm.$nextTick();
    expect(w.text()).toContain('Después');
  });
});
