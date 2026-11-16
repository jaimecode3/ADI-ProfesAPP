import axios from 'axios';
import { useSessionStore } from '@/stores/session';

const baseURL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api';

const http = axios.create({
  baseURL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Interceptor para inyectar token de autorización si hay sesión
http.interceptors.request.use(
  (config) => {
    try {
      const sessionStore = useSessionStore();
      if (sessionStore && sessionStore.token) {
        config.headers.Authorization = `Bearer ${sessionStore.token}`;
      }
    } catch {
      // Si se invoca fuera del contexto de Pinia (o pruebas aisladas), comprobar almacenamiento secundario si existiera
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Interceptor de respuesta para uniformar errores a { status, message }
http.interceptors.response.use(
  (response) => response.data,
  (error) => {
    if (error.response) {
      const status = error.response.status;
      const message =
        error.response.data?.error ||
        error.response.data?.message ||
        error.message ||
        'Error en la petición';
      return Promise.reject({ status, message });
    }

    if (error.request) {
      return Promise.reject({
        status: 0,
        message: 'No se pudo conectar con el servidor. Verifique la conexión o el backend.'
      });
    }

    return Promise.reject({
      status: null,
      message: error.message || 'Error inesperado'
    });
  }
);

export default http;
