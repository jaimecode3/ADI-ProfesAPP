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

import TeacherListPage from '@/pages/TeacherListPage.vue';
import teacherService from '@/services/teacherService';
import { useTeachersStore } from '@/stores/teachers';

const ionStub = { template: '<div><slot /></div>' };
const stubs = Object.fromEntries(
  [
    'IonPage',
    'IonHeader',
    'IonToolbar',
    'IonTitle',
    'IonButtons',
    'IonButton',
    'IonContent',
    'IonSearchbar',
    'IonChip',
    'IonLabel',
    'IonList',
    'IonItem',
    'IonSpinner',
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
const pageOf = (ids: number[], page = 1) => ({
  profesores: ids.map((id) => ({ id, nombre: `P${id}` })),
  total: 2,
  page,
  limit: 1,
});
const infiniteEvent = () => ({ target: { complete: vi.fn(), disabled: false } });

async function mountList() {
  const pinia = createPinia();
  setActivePinia(pinia);
  useTeachersStore().limit = 1;
  const w: any = mount(TeacherListPage, {
    global: { plugins: [pinia], stubs, mocks: { $router: { push: vi.fn(), replace: vi.fn() } } },
  });
  await flushPromises();
  return w;
}

describe('paginación del listado (it. 29, nivel página)', () => {
  beforeEach(() => vi.resetAllMocks());

  test('ionInfinite añade la página siguiente, completa el evento y al final deshabilita el scroll', async () => {
    (teacherService.list as any).mockResolvedValueOnce(pageOf([1], 1)).mockResolvedValueOnce(pageOf([2], 2));
    const w = await mountList();
    const store = useTeachersStore();
    expect(store.items.map((t: any) => t.id)).toEqual([1]);
    const ev = infiniteEvent();
    await w.vm.onInfinite(ev);
    await flushPromises();
    expect(ev.target.complete).toHaveBeenCalledTimes(1);
    expect(store.items.map((t: any) => t.id)).toEqual([1, 2]);
    expect(store.hasMore).toBe(false);
    expect(ev.target.disabled).toBe(true);
    expect(w.find('[data-testid="list-end"]').exists()).toBe(true);
    expect(w.text()).toContain('No hay más profesores');
  });

  test('fallo en pág. N: conserva items, muestra Reintentar y al reintentar completa la lista', async () => {
    (teacherService.list as any)
      .mockResolvedValueOnce(pageOf([1], 1))
      .mockRejectedValueOnce({ status: 0, message: 'caído' })
      .mockResolvedValueOnce(pageOf([2], 2));
    const w = await mountList();
    const store = useTeachersStore();
    await w.vm.onInfinite(infiniteEvent());
    expect(store.items.map((t: any) => t.id)).toEqual([1]);
    expect(store.moreError).toBe('caído');
    expect(w.find('[data-testid="btn-more-retry"]').exists()).toBe(true);
    await w.vm.retryMore();
    expect(store.items.map((t: any) => t.id)).toEqual([1, 2]);
    expect(store.hasMore).toBe(false);
  });

  test('ensureFilled rellena páginas si la pág. 1 no llena la pantalla', async () => {
    (teacherService.list as any).mockResolvedValue(pageOf([1], 1));
    const w = await mountList();
    const store = useTeachersStore();
    (teacherService.list as any).mockResolvedValueOnce(pageOf([2], 2));
    (w.vm.$refs.content.$el as any).getScrollElement = async () => ({ scrollHeight: 100, clientHeight: 800 });
    await w.vm.ensureFilled();
    expect(store.items.map((t: any) => t.id)).toEqual([1, 2]);
    expect(store.hasMore).toBe(false);
  });
});
