<template>
  <header class="navbar">
    <div class="navbar-brand">
      <strong>Plataforma Profesores</strong>
    </div>

    <div class="navbar-actions">
      <!-- Usuario Autenticado -->
      <template v-if="sessionStore.isAuthenticated">
        <span class="user-greeting">
          Hola, <strong>{{ displayName }}</strong>
        </span>
        <button type="button" @click="handleLogout" class="btn btn-outline">
          Cerrar sesión
        </button>
      </template>

      <!-- Usuario Anónimo / No Autenticado -->
      <template v-else>
        <button type="button" @click="$emit('open-login')" class="btn btn-primary">
          Iniciar sesión
        </button>
      </template>
    </div>
  </header>
</template>

<script>
import { useSessionStore } from '@/stores/session';
import authService from '@/services/authService';

export default {
  name: 'NavBar',
  emits: ['open-login'],
  setup() {
    const sessionStore = useSessionStore();
    return { sessionStore };
  },
  computed: {
    displayName() {
      if (!this.sessionStore.user) return '';
      return this.sessionStore.user.nombre || this.sessionStore.user.email || 'Usuario';
    }
  },
  methods: {
    handleLogout() {
      authService.logout();
    }
  }
};
</script>

<style scoped>
.navbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 24px;
  background-color: #2c3e50;
  color: #ffffff;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.navbar-brand {
  font-size: 18px;
}

.navbar-actions {
  display: flex;
  align-items: center;
  gap: 16px;
}

.user-greeting {
  font-size: 14px;
}

.btn {
  padding: 8px 14px;
  border-radius: 4px;
  font-size: 14px;
  cursor: pointer;
  border: 1px solid transparent;
  transition: background-color 0.2s, color 0.2s;
}

.btn-primary {
  background-color: #3498db;
  color: white;
}

.btn-primary:hover {
  background-color: #2980b9;
}

.btn-outline {
  background-color: transparent;
  border-color: #ecf0f1;
  color: #ecf0f1;
}

.btn-outline:hover {
  background-color: #ecf0f1;
  color: #2c3e50;
}
</style>
