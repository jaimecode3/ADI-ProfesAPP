import { defineStore } from 'pinia';

const STORAGE_KEY = 'app_profes_session';

function loadStoredSession() {
  try {
    if (typeof localStorage === 'undefined') return { user: null, token: null };
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { user: null, token: null };
    const parsed = JSON.parse(raw);
    return {
      user: parsed.user || null,
      token: parsed.token || null
    };
  } catch {
    return { user: null, token: null };
  }
}

export const useSessionStore = defineStore('session', {
  state: () => {
    const stored = loadStoredSession();
    return {
      user: stored.user,
      token: stored.token,
      sessionExpiredMessage: null
    };
  },
  getters: {
    isAuthenticated: (state) => Boolean(state.token)
  },
  actions: {
    setSession({ user, token }) {
      this.user = user;
      this.token = token;
      this.sessionExpiredMessage = null;
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({ user, token }));
      } catch {
        // En entornos sin acceso a localStorage
      }
    },
    clearSession(expired = false) {
      this.user = null;
      this.token = null;
      try {
        localStorage.removeItem(STORAGE_KEY);
      } catch {
        // En entornos sin acceso a localStorage
      }
      if (expired) {
        this.sessionExpiredMessage = 'Tu sesión ha caducado o es inválida. Por favor, inicia sesión nuevamente.';
      } else {
        this.sessionExpiredMessage = null;
      }
    },
    clearExpiredMessage() {
      this.sessionExpiredMessage = null;
    }
  }
});
