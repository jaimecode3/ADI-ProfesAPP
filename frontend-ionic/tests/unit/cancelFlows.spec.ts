import { flushPromises, mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import { beforeEach, describe, expect, test, vi } from 'vitest';

const ctrl = vi.hoisted(() => ({ create: vi.fn(), lastConfig: null as any }));
vi.mock('@capacitor/app', () => ({ App: { addListener: vi.fn(async () => ({ remove: vi.fn() })) } }));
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
    alertController: { create: ctrl.create },
  };
});

import TeacherForm from '@/components/TeacherForm.vue';
import TeacherDetailPage from '@/pages/TeacherDetailPage.vue';
import TeacherFormPage from '@/pages/TeacherFormPage.vue';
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
    'IonList',
    'IonItem',
    'IonLabel',
    'IonSpinner',
    'IonCard',
    'IonCardHeader',
    'IonCardTitle',
    'IonCardSubtitle',
    'IonCardContent',
    'IonInput',
    'IonTextarea',
    'IonSelect',
    'IonSelectOption',
  ].map((n) => [n, ionStub]),
);
const alertWithRole = (role: string) => async (cfg: any) => {
  ctrl.lastConfig = cfg;
  return { present: vi.fn(async () => {}), onDidDismiss: vi.fn(async () => ({ role })) };
};

describe('cancelar edición y borrado (it. 29)', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    setActivePinia(createPinia());
  });

  test('TeacherForm: isDirty/markClean reflejan cambios sin guardar', async () => {
    const w: any = mount(TeacherForm, {
      props: {
        teacher: { id: 1, nombre: 'Ana', tematica_imparte: 'Mates', nivel_educativo_imparte: 'Primaria' },
        saving: false,
        submitLabel: 'Guardar',
      },
      global: { stubs },
    });
    expect(w.vm.isDirty()).toBe(false);
    w.vm.formData.nombre = 'Berta';
    expect(w.vm.isDirty()).toBe(true);
    w.vm.markClean();
    expect(w.vm.isDirty()).toBe(false);
  });

  test('TeacherFormPage: sin cambios sale sin diálogo; con cambios, seguir editando bloquea y descartar permite salir sin guardar', async () => {
    const formStub = {
      template: '<div />',
      data: () => ({ dirty: false }),
      methods: {
        isDirty() {
          return this.dirty;
        },
        markClean() {
          this.dirty = false;
        },
      },
    };
    const w: any = mount(TeacherFormPage, {
      props: { mode: 'edit' },
      global: {
        stubs: { ...stubs, TeacherForm: formStub },
        mocks: {
          $route: { params: { id: '1' }, path: '/tabs/teachers/1/edit', fullPath: '/tabs/teachers/1/edit' },
          $router: { push: vi.fn(), replace: vi.fn(), back: vi.fn() },
        },
      },
    });
    await expect(w.vm.confirmDiscardIfDirty()).resolves.toBe(true);
    expect(ctrl.create).not.toHaveBeenCalled();

    w.vm.$refs.form.dirty = true;
    ctrl.create.mockImplementation(alertWithRole('cancel'));
    await expect(w.vm.confirmDiscardIfDirty()).resolves.toBe(false);
    ctrl.create.mockImplementation(alertWithRole('confirm'));
    await expect(w.vm.confirmDiscardIfDirty()).resolves.toBe(true);
    expect(teacherService.update).not.toHaveBeenCalled();
  });

  test('TeacherDetailPage: cancelar el borrado no llama al servicio ni muta lista/detalle', async () => {
    (teacherService.get as any).mockResolvedValue({ profesor: { id: 1, nombre: 'Ana' } });
    (teacherService.getSlots as any).mockResolvedValue([]);
    const pinia = createPinia();
    setActivePinia(pinia);
    const store = useTeachersStore();
    store.items = [{ id: 1, nombre: 'Ana' }];
    store.total = 1;
    ctrl.create.mockImplementation(alertWithRole('cancel'));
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
    await w.vm.confirmDelete();
    const cancelBtn = ctrl.lastConfig.buttons.find((b: any) => b.role === 'cancel');
    expect(cancelBtn.text).toMatch(/cancelar/i);
    if (cancelBtn.handler) await cancelBtn.handler();
    expect(teacherService.remove).not.toHaveBeenCalled();
    expect(store.items.map((t: any) => t.id)).toEqual([1]);
    expect(store.selectedTeacher).toMatchObject({ id: 1 });
  });
});
