<template>
  <header class="navbar">
    <div class="navbar-brand">
      <router-link to="/" class="brand-link">
        <strong>Plataforma Profesores</strong>
      </router-link>
    </div>

    <nav class="navbar-nav">
      <router-link to="/" class="nav-item">Profesores</router-link>
      <router-link v-if="sessionStore.isAuthenticated" to="/teachers/new" class="nav-item">
        Crear Profesor
      </router-link>
      <router-link v-if="sessionStore.isAuthenticated" to="/reservas" class="nav-item">
        Mis Reservas
      </router-link>
    </nav>

    <div class="navbar-actions">
      <!-- Usuario Autenticado -->
      <template v-if="sessionStore.isAuthenticated">
        <span class="user-greeting">
          Hola, <strong>{{ displayName }}</strong>
        </span>
        <el-button type="info" plain size="small" @click="handleLogout" class="btn-logout">
          Cerrar sesión
        </el-button>
      </template>

      <!-- Usuario Anónimo / No Autenticado -->
      <template v-else>
        <router-link to="/login">
          <el-button type="primary" size="small">
            Iniciar sesión
          </el-button>
        </router-link>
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

.brand-link {
  color: #fff;
  text-decoration: none;
}

.navbar-nav {
  display: flex;
  gap: 16px;
}

.nav-item {
  color: #ecf0f1;
  text-decoration: none;
  font-weight: 500;
  transition: color 0.2s;
}

.nav-item:hover, .nav-item.router-link-exact-active {
  color: #409eff;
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
