import { describe, it, expect, beforeEach } from 'vitest';
import { setActivePinia, createPinia } from 'pinia';
import { createAppRouter, routes } from '../src/router';
import { useSessionStore } from '../src/stores/session';

describe('Router SPA & Navigation Guards (Iteración 17)', () => {
  beforeEach(() => {
    setActivePinia(createPinia());
  });

  it('declara todas las rutas requeridas en la especificación', () => {
    const paths = routes.map(r => r.path);
    expect(paths).toContain('/');
    expect(paths).toContain('/teachers/:id');
    expect(paths).toContain('/teachers/new');
    expect(paths).toContain('/teachers/:id/edit');
    expect(paths).toContain('/reservas');
    expect(paths).toContain('/login');
    expect(paths).toContain('/:pathMatch(.*)*');
  });

  it('marca las rutas que requieren sesión con meta.requiresAuth', () => {
    const createRoute = routes.find(r => r.path === '/teachers/new');
    const editRoute = routes.find(r => r.path === '/teachers/:id/edit');
    const bookingsRoute = routes.find(r => r.path === '/reservas');

    expect(createRoute.meta?.requiresAuth).toBe(true);
    expect(editRoute.meta?.requiresAuth).toBe(true);
    expect(bookingsRoute.meta?.requiresAuth).toBe(true);
  });

  it('permite navegación libre en rutas públicas sin sesión', async () => {
    const router = createAppRouter();
    await router.push('/');
    expect(router.currentRoute.value.path).toBe('/');

    await router.push('/teachers/123');
    expect(router.currentRoute.value.path).toBe('/teachers/123');
    expect(router.currentRoute.value.params.id).toBe('123');
  });

  it('redirige a /login con query.redirect al intentar acceder a ruta protegida sin sesión', async () => {
    const router = createAppRouter();
    const sessionStore = useSessionStore();
    sessionStore.clearSession();

    await router.push('/teachers/new');
    expect(router.currentRoute.value.path).toBe('/login');
    expect(router.currentRoute.value.query.redirect).toBe('/teachers/new');

    await router.push('/teachers/99/edit');
    expect(router.currentRoute.value.path).toBe('/login');
    expect(router.currentRoute.value.query.redirect).toBe('/teachers/99/edit');

    await router.push('/reservas');
    expect(router.currentRoute.value.path).toBe('/login');
    expect(router.currentRoute.value.query.redirect).toBe('/reservas');
  });

  it('permite acceder a rutas protegidas cuando el usuario está autenticado', async () => {
    const router = createAppRouter();
    const sessionStore = useSessionStore();
    sessionStore.setSession({
      user: { id: 'u1', email: 'profe@example.com' },
      token: 'jwt-valido'
    });

    await router.push('/teachers/new');
    expect(router.currentRoute.value.path).toBe('/teachers/new');

    await router.push('/reservas');
    expect(router.currentRoute.value.path).toBe('/reservas');
  });

  it('resuelve 404 para rutas inexistentes', async () => {
    const router = createAppRouter();
    await router.push('/ruta-completamente-inventada');
    expect(router.currentRoute.value.name).toBe('not-found');
  });
});
