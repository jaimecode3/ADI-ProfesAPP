import { createPinia, setActivePinia } from 'pinia';
import { beforeEach, describe, expect, test } from 'vitest';

import { useSessionStore } from '@/stores/session';

describe('session store (it. 22, reutilizado sin cambios)', () => {
  beforeEach(() => {
    setActivePinia(createPinia());
    localStorage.clear();
  });

  test('estado inicial sin sesión', () => {
    const session = useSessionStore();
    expect(session.user).toBeNull();
    expect(session.token).toBeNull();
    expect(session.isAuthenticated).toBe(false);
  });

  test('setSession guarda usuario/token y persiste', () => {
    const session = useSessionStore();
    session.setSession({ user: { nombre: 'Usuario A (Con Datos)' }, token: 'abc' });
    expect(session.isAuthenticated).toBe(true);
    expect(session.user.nombre).toBe('Usuario A (Con Datos)');
    expect(JSON.parse(localStorage.getItem('app_profes_session')).token).toBe('abc');
  });

  test('clearSession limpia estado y persistencia', () => {
    const session = useSessionStore();
    session.setSession({ user: { nombre: 'A' }, token: 'abc' });
    session.clearSession();
    expect(session.user).toBeNull();
    expect(session.token).toBeNull();
    expect(session.isAuthenticated).toBe(false);
    expect(localStorage.getItem('app_profes_session')).toBeNull();
  });
});
