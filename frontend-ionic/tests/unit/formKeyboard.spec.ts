import { mount } from '@vue/test-utils';
import { beforeEach, describe, expect, test, vi } from 'vitest';

vi.mock('@/services/authService', () => ({ default: { login: vi.fn(), logout: vi.fn() } }));
vi.mock('@ionic/vue', async (importOriginal) => {
  const actual: any = await importOriginal();
  return {
    ...actual,
    toastController: { create: vi.fn(async () => ({ present: vi.fn() })) },
    alertController: { create: vi.fn(async () => ({ present: vi.fn() })) },
  };
});

import LoginForm from '@/components/LoginForm.vue';
import TeacherForm from '@/components/TeacherForm.vue';
import authService from '@/services/authService';

const mkStub = () => ({
  template: '<div><slot /></div>',
  props: ['label', 'type', 'inputmode', 'autocomplete', 'modelValue', 'maxlength', 'disabled', 'placeholder'],
});
const inputStub = mkStub();
const textareaStub = mkStub();
const genericStub = mkStub();
const stubs = {
  IonInput: inputStub,
  IonTextarea: textareaStub,
  IonSelect: genericStub,
  IonSelectOption: genericStub,
  IonItem: genericStub,
  IonList: genericStub,
  IonButton: genericStub,
  IonSpinner: genericStub,
  IonNote: genericStub,
  IonInputPasswordToggle: genericStub,
};

const mountLogin = () => mount(LoginForm, { global: { stubs } });
const mountTeacher = () =>
  mount(TeacherForm, { props: { teacher: null, saving: false, submitLabel: 'Crear' }, global: { stubs } });
const inputProps = (w: any) => w.findAllComponents(inputStub as any).map((c: any) => c.props());

describe('formularios y teclado (it. 29)', () => {
  beforeEach(() => vi.resetAllMocks());

  test('login inválido: errores y no llama a authService.login', async () => {
    const w: any = mountLogin();
    await w.vm.handleSubmit();
    expect(w.vm.errors.email).toMatch(/obligatorio/);
    expect(w.vm.errors.password).toMatch(/obligatoria/);
    w.vm.email = 'sin-arroba';
    w.vm.password = 'x';
    await w.vm.handleSubmit();
    expect(w.vm.errors.email).toMatch(/formato/);
    expect(authService.login).not.toHaveBeenCalled();
  });

  test('login válido: llama una vez y emite login-success', async () => {
    (authService.login as any).mockResolvedValue({ id: 1, nombre: 'A' });
    const w: any = mountLogin();
    w.vm.email = 'a@b.com';
    w.vm.password = 'secreto';
    await w.vm.handleSubmit();
    expect(authService.login).toHaveBeenCalledWith('a@b.com', 'secreto');
    expect(w.emitted('login-success')?.[0]?.[0]).toMatchObject({ id: 1 });
  });

  test('login: teclado email/password correctos', () => {
    const [email, password] = inputProps(mountLogin());
    expect(email).toMatchObject({ type: 'email', inputmode: 'email', autocomplete: 'email' });
    expect(password).toMatchObject({ type: 'password', autocomplete: 'current-password' });
  });

  test('profesor inválido: errores por campo y no emite save', async () => {
    const w: any = mountTeacher();
    await w.vm.handleSubmit();
    expect(w.vm.errors.nombre).toBeTruthy();
    expect(w.vm.errors.tematica_imparte).toBeTruthy();
    expect(w.emitted('save')).toBeUndefined();
  });

  test('profesor válido: emite save con el payload', async () => {
    const w: any = mountTeacher();
    w.vm.formData.nombre = 'Ana';
    w.vm.formData.tematica_imparte = 'Mates';
    w.vm.formData.nivel_educativo_imparte = 'Primaria';
    await w.vm.handleSubmit();
    expect(w.emitted('save')?.[0]?.[0]).toMatchObject({ nombre: 'Ana' });
  });

  test('profesor: teclado/tipos por campo correctos', () => {
    const w: any = mountTeacher();
    const [nombre, apellido, tematica, precio, fecha, horaInicio] = inputProps(w);
    expect(nombre).toMatchObject({ type: 'text' });
    expect(apellido).toMatchObject({ type: 'text' });
    expect(tematica).toMatchObject({ type: 'text' });
    expect(precio).toMatchObject({ type: 'number', inputmode: 'decimal' });
    expect(fecha).toMatchObject({ type: 'date' });
    expect(horaInicio).toMatchObject({ type: 'time' });
    expect(w.findComponent(textareaStub as any).props().maxlength).toBe(100);
  });
});
