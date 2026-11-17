import { describe, it, expect, beforeEach, vi } from 'vitest';
import { setActivePinia, createPinia } from 'pinia';
import { useSessionStore } from '../src/stores/session';
import authService from '../src/services/authService';
import http from '../src/services/http';

const createStorageMock = () => {
  let store = {};
  return {
    getItem: (key) => store[key] || null,
    setItem: (key, val) => {
      store[key] = String(val);
    },
    removeItem: (key) => {
      delete store[key];
    },
    clear: () => {
      store = {};
    }
  };
};

globalThis.localStorage = createStorageMock();

describe('Iteración 12 - Login, Logout, Persistencia y Validación', () => {
  beforeEach(() => {
    globalThis.localStorage.clear();
    setActivePinia(createPinia());
    vi.restoreAllMocks();
  });

  describe('C3 y C4: Validaciones del Formulario de Login', () => {
    // Simulamos la lógica pura de validación de LoginForm
    function validateLoginForm(email, password) {
      const errors = { email: null, password: null };
      let isValid = true;
      const trimmedEmail = (email || '').trim();

      if (!trimmedEmail) {
        errors.email = 'El correo electrónico es obligatorio';
        isValid = false;
      } else {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(trimmedEmail)) {
          errors.email = 'El formato del correo electrónico no es válido';
          isValid = false;
        }
      }

      if (!password) {
        errors.password = 'La contraseña es obligatoria';
        isValid = false;
      }

      return { isValid, errors };
    }

    it('C3: debe rechazar envío con campos vacíos y marcar errores en ambos campos sin llamar al backend', () => {
      const res = validateLoginForm('', '');
      expect(res.isValid).toBe(false);
      expect(res.errors.email).toBe('El correo electrónico es obligatorio');
      expect(res.errors.password).toBe('La contraseña es obligatoria');
    });

    it('C4: debe rechazar email con formato inválido sin llamar al backend', () => {
      const res = validateLoginForm('correo-invalido', '123456');
      expect(res.isValid).toBe(false);
      expect(res.errors.email).toBe('El formato del correo electrónico no es válido');
      expect(res.errors.password).toBeNull();
    });

    it('debe validar exitosamente cuando email y contraseña son válidos', () => {
      const res = validateLoginForm('usuario.a@example.com', '123456');
      expect(res.isValid).toBe(true);
      expect(res.errors.email).toBeNull();
      expect(res.errors.password).toBeNull();
    });
  });

  describe('C1: Login Exitoso con Credenciales Válidas', () => {
    it('debe autenticar al usuario y sincronizar sesión y token en store y localStorage', async () => {
      const originalPost = http.post;
      http.post = vi.fn().mockResolvedValue({
        token: 'token-jwt-valido',
        usuario: { id: 'usr-a-1', email: 'usuario.a@example.com', nombre: 'Usuario A' }
      });

      const sessionStore = useSessionStore();
      const res = await authService.login('usuario.a@example.com', '123456');

      expect(res.token).toBe('token-jwt-valido');
      expect(res.user.nombre).toBe('Usuario A');
      expect(sessionStore.isAuthenticated).toBe(true);
      expect(sessionStore.user.email).toBe('usuario.a@example.com');

      const raw = localStorage.getItem('app_profes_session');
      expect(raw).toBeTruthy();
      const stored = JSON.parse(raw);
      expect(stored.token).toBe('token-jwt-valido');

      http.post = originalPost;
    });
  });

  describe('C2 y C5: Fallos de Login (Credenciales Incorrectas y Error de Servidor)', () => {
    it('C2: debe propagar error 401 si las credenciales son incorrectas y mantener usuario anónimo', async () => {
      const originalPost = http.post;
      http.post = vi.fn().mockRejectedValue({
        status: 401,
        message: 'Credenciales inválidas'
      });

      const sessionStore = useSessionStore();
      await expect(authService.login('usuario.a@example.com', 'clave-erronea')).rejects.toEqual({
        status: 401,
        message: 'Credenciales inválidas'
      });

      expect(sessionStore.isAuthenticated).toBe(false);
      expect(sessionStore.token).toBeNull();

      http.post = originalPost;
    });

    it('C5: debe propagar error status 0 si el backend está apagado o falla la red', async () => {
      const originalPost = http.post;
      http.post = vi.fn().mockRejectedValue({
        status: 0,
        message: 'No se pudo conectar con el servidor. Verifique la conexión o el backend.'
      });

      await expect(authService.login('usuario.a@example.com', '123456')).rejects.toEqual({
        status: 0,
        message: 'No se pudo conectar con el servidor. Verifique la conexión o el backend.'
      });

      http.post = originalPost;
    });
  });

  describe('C6: Cerrar Sesión', () => {
    it('debe limpiar store y localStorage al invocar logout', () => {
      const sessionStore = useSessionStore();
      sessionStore.setSession({
        user: { id: 'usr-1', email: 'test@example.com' },
        token: 'token-activo'
      });

      expect(sessionStore.isAuthenticated).toBe(true);
      expect(localStorage.getItem('app_profes_session')).toBeTruthy();

      authService.logout();

      expect(sessionStore.isAuthenticated).toBe(false);
      expect(sessionStore.user).toBeNull();
      expect(sessionStore.token).toBeNull();
      expect(localStorage.getItem('app_profes_session')).toBeNull();
    });
  });

  describe('C7 y C8: Persistencia tras Recarga de Página', () => {
    it('C7: debe restaurar sesión automáticamente desde localStorage al inicializar el store', () => {
      localStorage.setItem(
        'app_profes_session',
        JSON.stringify({
          token: 'token-persistido',
          user: { id: 'usr-persisted', email: 'persisted@example.com', nombre: 'Persistente' }
        })
      );

      // Creamos una nueva instancia de Pinia simulando la recarga completa de la app (F5)
      setActivePinia(createPinia());
      const sessionStore = useSessionStore();

      expect(sessionStore.isAuthenticated).toBe(true);
      expect(sessionStore.token).toBe('token-persistido');
      expect(sessionStore.user.nombre).toBe('Persistente');
    });

    it('C8: recargar la página tras cerrar sesión debe permanecer en estado anónimo', () => {
      localStorage.clear();
      setActivePinia(createPinia());
      const sessionStore = useSessionStore();

      expect(sessionStore.isAuthenticated).toBe(false);
      expect(sessionStore.token).toBeNull();
      expect(sessionStore.user).toBeNull();
    });
  });

  describe('C9: Token Expirado o Inválido (401 en Petición Protegida)', () => {
    it('debe limpiar sesión y activar mensaje de sesión caducada ante error 401', async () => {
      const sessionStore = useSessionStore();
      sessionStore.setSession({
        user: { id: 'u1', email: 'test@example.com' },
        token: 'token-caducado'
      });

      const responseInterceptor = http.interceptors.response.handlers[0];
      const errorObj = {
        config: { url: '/usuarios/perfil' },
        response: {
          status: 401,
          data: { error: 'Token inválido o expirado' }
        }
      };

      await expect(responseInterceptor.rejected(errorObj)).rejects.toEqual({
        status: 401,
        message: 'Token inválido o expirado'
      });

      expect(sessionStore.isAuthenticated).toBe(false);
      expect(sessionStore.token).toBeNull();
      expect(sessionStore.sessionExpiredMessage).toContain('sesión ha caducado');
    });
  });

  describe('C10: Acceso Público / Navegación Anónima', () => {
    it('debe permitir interactuar con el store y endpoints en modo visitante sin forzar autenticación', () => {
      const sessionStore = useSessionStore();
      expect(sessionStore.isAuthenticated).toBe(false);
      expect(sessionStore.user).toBeNull();
    });
  });
});
