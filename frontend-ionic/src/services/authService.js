import http from './http';
import { useSessionStore } from '@/stores/session';

export const authService = {
  async login(email, password) {
    const data = await http.post('/auth/login', { email, password });
    const sessionData = {
      token: data.token,
      user: data.usuario || data.user
    };

    try {
      const sessionStore = useSessionStore();
      sessionStore.setSession(sessionData);
    } catch {
      // Ignorar si se ejecuta fuera de contexto Vue/Pinia
    }

    return sessionData;
  },

  logout() {
    try {
      const sessionStore = useSessionStore();
      sessionStore.clearSession();
    } catch {
      // Ignorar si se ejecuta fuera de contexto Vue/Pinia
    }
  }
};

export default authService;
