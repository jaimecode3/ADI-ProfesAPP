import { describe, it, expect, beforeEach } from 'vitest';
import { setActivePinia, createPinia } from 'pinia';
import { useSessionStore } from '../src/stores/session';
import { useTeachersStore } from '../src/stores/teachers';
import http from '../src/services/http';
import authService from '../src/services/authService';
import teacherService from '../src/services/teacherService';

describe('Iteración 11 - Frontend Tests', () => {
  beforeEach(() => {
    setActivePinia(createPinia());
  });

  describe('Stores', () => {
    it('stores/session.js debe tener estado inicial correcto y getter isAuthenticated reactivo', () => {
      const sessionStore = useSessionStore();
      expect(sessionStore.user).toBeNull();
      expect(sessionStore.token).toBeNull();
      expect(sessionStore.isAuthenticated).toBe(false);

      sessionStore.setSession({
        user: { id: 'u1', email: 'test@example.com' },
        token: 'fake-jwt-token'
      });

      expect(sessionStore.isAuthenticated).toBe(true);
      expect(sessionStore.user.email).toBe('test@example.com');

      sessionStore.clearSession();
      expect(sessionStore.isAuthenticated).toBe(false);
      expect(sessionStore.token).toBeNull();
    });

    it('stores/teachers.js debe tener estado inicial correcto', () => {
      const teachersStore = useTeachersStore();
      expect(teachersStore.items).toEqual([]);
      expect(teachersStore.total).toBe(0);
      expect(teachersStore.page).toBe(1);
      expect(teachersStore.loading).toBe(false);
      expect(teachersStore.error).toBeNull();
    });
  });

  describe('Cliente HTTP y normalización de errores', () => {
    it('debe inyectar token Authorization en request interceptor si hay sesión activa', async () => {
      const sessionStore = useSessionStore();
      sessionStore.setSession({ user: { id: 'u1' }, token: 'token-123' });

      // Verificamos el interceptor de request directamente
      const requestInterceptor = http.interceptors.request.handlers[0];
      const config = { headers: {} };
      const modifiedConfig = requestInterceptor.fulfilled(config);

      expect(modifiedConfig.headers.Authorization).toBe('Bearer token-123');
    });

    it('no debe inyectar token Authorization si no hay sesión', async () => {
      const sessionStore = useSessionStore();
      sessionStore.clearSession();

      const requestInterceptor = http.interceptors.request.handlers[0];
      const config = { headers: {} };
      const modifiedConfig = requestInterceptor.fulfilled(config);

      expect(modifiedConfig.headers.Authorization).toBeUndefined();
    });

    it('debe transformar errores HTTP a { status, message } uniformes en response interceptor', async () => {
      const responseInterceptor = http.interceptors.response.handlers[0];
      const errorObj = {
        response: {
          status: 401,
          data: { error: 'Credenciales inválidas' }
        }
      };

      await expect(responseInterceptor.rejected(errorObj)).rejects.toEqual({
        status: 401,
        message: 'Credenciales inválidas'
      });
    });

    it('debe normalizar errores de red sin respuesta a status 0 uniforme', async () => {
      const responseInterceptor = http.interceptors.response.handlers[0];
      const errorObj = {
        request: {}
      };

      await expect(responseInterceptor.rejected(errorObj)).rejects.toEqual({
        status: 0,
        message: 'No se pudo conectar con el servidor. Verifique la conexión o el backend.'
      });
    });
  });

  describe('Servicios', () => {
    it('authService.login debe retornar { token, user } y actualizar el store de sesión', async () => {
      const originalPost = http.post;
      http.post = async (url, body) => {
        return {
          message: 'Inicio de sesión exitoso',
          token: 'jwt-auth-token',
          usuario: { id: 'u1', email: body.email }
        };
      };

      const result = await authService.login('test@example.com', '123456');
      expect(result).toEqual({
        token: 'jwt-auth-token',
        user: { id: 'u1', email: 'test@example.com' }
      });

      const sessionStore = useSessionStore();
      expect(sessionStore.isAuthenticated).toBe(true);

      authService.logout();
      expect(sessionStore.isAuthenticated).toBe(false);

      http.post = originalPost;
    });

    it('teacherService.search debe transformar error 404 en { profesores: [], total: 0 }', async () => {
      const originalGet = http.get;
      http.get = async () => {
        return Promise.reject({
          status: 404,
          message: 'No se encontraron profesores'
        });
      };

      const result = await teacherService.search({ materia: 'Inexistente' });
      expect(result).toEqual({
        profesores: [],
        total: 0
      });

      http.get = originalGet;
    });

    it('teacherService.list debe invocar http.get con query params', async () => {
      const originalGet = http.get;
      let calledUrl = '';
      let calledConfig = null;

      http.get = async (url, config) => {
        calledUrl = url;
        calledConfig = config;
        return { total: 10, page: 1, limit: 5, totalPages: 2, profesores: [] };
      };

      const res = await teacherService.list({ page: 1, limit: 5 });
      expect(calledUrl).toBe('/profesores');
      expect(calledConfig.params).toEqual({ page: 1, limit: 5 });
      expect(res.limit).toBe(5);

      http.get = originalGet;
    });

    it('teacherService.get, create, update, remove deben llamar a las rutas correspondientes', async () => {
      const originalGet = http.get;
      const originalPost = http.post;
      const originalPut = http.put;
      const originalDelete = http.delete;

      http.get = async (url) => ({ url });
      http.post = async (url, data) => ({ url, data });
      http.put = async (url, data) => ({ url, data });
      http.delete = async (url) => ({ url });

      expect(await teacherService.get('p1')).toEqual({ url: '/profesores/p1' });
      expect(await teacherService.create({ nombre: 'Juan' })).toEqual({ url: '/profesores', data: { nombre: 'Juan' } });
      expect(await teacherService.update('p1', { nombre: 'Juan Mod' })).toEqual({ url: '/profesores/p1', data: { nombre: 'Juan Mod' } });
      expect(await teacherService.remove('p1')).toEqual({ url: '/profesores/p1' });

      http.get = originalGet;
      http.post = originalPost;
      http.put = originalPut;
      http.delete = originalDelete;
    });
  });
});
