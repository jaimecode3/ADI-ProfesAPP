import { flushPromises, mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import { beforeEach, describe, expect, test, vi } from 'vitest';

const cap = vi.hoisted(() => ({ addListener: vi.fn(), handler: null as any, remove: vi.fn(async () => {}) }));
vi.mock('@capacitor/app', () => ({ App: { addListener: cap.addListener } }));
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
    alertController: {
      create: vi.fn(async () => ({ present: vi.fn(), onDidDismiss: vi.fn(async () => ({ role: 'cancel' })) })),
    },
  };
});

import MyBookingsPage from '@/pages/MyBookingsPage.vue';
import TeacherDetailPage from '@/pages/TeacherDetailPage.vue';
import TeacherFormPage from '@/pages/TeacherFormPage.vue';
import authService from '@/services/authService';
import teacherService from '@/services/teacherService';
import { useReservasStore } from '@/stores/reservas';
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
    'IonCard',
    'IonCardHeader',
    'IonCardTitle',
    'IonCardSubtitle',
    'IonCardContent',
    'IonList',
    'IonItem',
    'IonLabel',
    'IonSpinner',
    'IonRefresher',
    'IonRefresherContent',
    'IonInfiniteScroll',
    'IonInfiniteScrollContent',
  ].map((n) => [n, ionStub]),
);
const route = (path: string) => ({ params: { id: '1' }, path, fullPath: path });

describe('botón atrás (it. 29)', () => {
  beforeEach(() => {
    setActivePinia(createPinia());
    vi.resetAllMocks();
    cap.remove.mockResolvedValue(undefined);
    (teacherService.get as any).mockResolvedValue({ profesor: { id: 1, nombre: 'Ana' } });
    (teacherService.getSlots as any).mockResolvedValue([]);
  });

  test('detalle: defaultHref según origen (listado o reservas)', async () => {
    const fromList: any = mount(TeacherDetailPage, { global: { stubs, mocks: { $route: route('/tabs/teachers/1') } } });
    expect(fromList.vm.defaultHref).toBe('/tabs/teachers');
    const fromBookings: any = mount(TeacherDetailPage, {
      global: { stubs, mocks: { $route: route('/tabs/reservas/profesor/1') } },
    });
    expect(fromBookings.vm.defaultHref).toBe('/tabs/reservas');
    await flushPromises();
  });

  test('formulario: hardware back registrado al entrar, retirado al salir y sin duplicar', async () => {
    cap.addListener.mockImplementation(async (_e: string, h: any) => {
      cap.handler = h;
      return { remove: cap.remove };
    });
    const back = vi.fn();
    const w: any = mount(TeacherFormPage, {
      props: { mode: 'create' },
      global: {
        stubs,
        mocks: { $route: route('/tabs/teachers/new'), $router: { back, push: vi.fn(), replace: vi.fn() } },
      },
    });
    w.vm.$options.ionViewDidEnter.call(w.vm);
    w.vm.$options.ionViewDidEnter.call(w.vm);
    await flushPromises();
    w.vm.$options.ionViewDidEnter.call(w.vm);
    await flushPromises();
    expect(cap.addListener).toHaveBeenCalledTimes(1);
    await cap.handler();
    expect(back).toHaveBeenCalledTimes(1);
    w.vm.$options.ionViewWillLeave.call(w.vm);
    expect(cap.remove).toHaveBeenCalledTimes(1);
    await flushPromises();
  });

  test('tras logout: replace a /login y stores limpios, sin datos privados', async () => {
    const replace = vi.fn();
    const w: any = mount(MyBookingsPage, {
      global: { stubs, mocks: { $route: route('/tabs/reservas'), $router: { replace, push: vi.fn() } } },
    });
    useReservasStore().items = [{ id: 9 }];
    useTeachersStore().items = [{ id: 1 }];
    w.vm.doLogout();
    expect(authService.logout).toHaveBeenCalledTimes(1);
    expect(replace).toHaveBeenCalledWith('/login');
    expect(useReservasStore().items).toEqual([]);
    expect(useTeachersStore().items).toEqual([]);
  });
});
