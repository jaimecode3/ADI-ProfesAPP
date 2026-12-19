import axios from 'axios';
import { useSessionStore } from '@/stores/session';

const baseURL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api';

const http = axios.create({
  baseURL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor para inyectar token de autorización si hay sesión
http.interceptors.request.use(
  (config) => {
    // Sin conexión: no se llama al backend ni se pierde lo escrito (las
    // pantallas conservan el formulario al recibir este rechazo status 0).
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      return Promise.reject({
        status: 0,
        message: 'Sin conexión. La acción no se ha realizado; inténtalo de nuevo al recuperar la conexión.',
      });
    }
    try {
      const sessionStore = useSessionStore();
      if (sessionStore && sessionStore.token) {
        config.headers.Authorization = `Bearer ${sessionStore.token}`;
      }
    } catch {
      // Si se invoca fuera del contexto de Pinia
    }
    return config;
  },
  (error) => Promise.reject(error),
);

function avisaraBanner(tipo) {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event(tipo));
  }
}

// Interceptor de respuesta para uniformar errores y detectar token expirado/inválido
http.interceptors.response.use(
  (response) => {
    avisaraBanner('app:online');
    return response.data;
  },
  (error) => {
    // Rechazo offline del interceptor de petición: se deja tal cual (status 0).
    if (error && error.status === 0 && error.message) {
      return Promise.reject(error);
    }
    if (error.response) {
      const status = error.response.status;
      const message =
        error.response.data?.error || error.response.data?.message || error.message || 'Error en la petición';

      // Si el servidor devuelve 401 en una petición que no sea /auth/login, la sesión ha caducado o es inválida
      const isLoginRequest = error.config && error.config.url && error.config.url.includes('/auth/login');
      if (status === 401 && !isLoginRequest) {
        try {
          const sessionStore = useSessionStore();
          if (sessionStore && sessionStore.isAuthenticated) {
            sessionStore.clearSession(true);
          }
        } catch {
          // Ignorar si no hay contexto de store
        }
      }

      return Promise.reject({ status, message });
    }

    if (error.request) {
      // Fallo de red real (sin respuesta): se avisa a OfflineBanner aunque
      // navigator.onLine diga true (p. ej. WebView de Android en emulador).
      avisaraBanner('app:offline');
      return Promise.reject({
        status: 0,
        message: 'No se pudo conectar con el servidor. Verifique la conexión o el backend.',
      });
    }

    return Promise.reject({
      status: null,
      message: error.message || 'Error inesperado',
    });
  },
);

export default http;
