<template>
  <div id="app">
    <NavBar />

    <main class="main-content">
      <!-- Mensaje de sesión caducada -->
      <el-alert
        v-if="sessionStore.sessionExpiredMessage"
        :title="sessionStore.sessionExpiredMessage"
        type="warning"
        show-icon
        closable
        style="margin-bottom: 1rem"
        @close="sessionStore.clearExpiredMessage()"
      />

      <!-- Notificación de éxito global -->
      <el-alert
        v-if="teachersStore.feedbackMessage"
        :title="teachersStore.feedbackMessage"
        type="success"
        show-icon
        closable
        style="margin-bottom: 1rem"
        data-testid="feedback-success-alert"
        @close="teachersStore.clearFeedback()"
      />

      <!-- Vista enrutada SPA -->
      <router-view />
    </main>

    <footer class="app-footer">
      <p>&copy; 2026 Plataforma de Profesores Particulares - Sistema de Gestión de Clases</p>
    </footer>
  </div>
</template>

<script>
import NavBar from '@/components/NavBar.vue';
import { useSessionStore } from '@/stores/session';
import { useTeachersStore } from '@/stores/teachers';

export default {
  name: 'App',
  components: {
    NavBar
  },
  setup() {
    const sessionStore = useSessionStore();
    const teachersStore = useTeachersStore();
    return {
      sessionStore,
      teachersStore
    };
  },
  watch: {
    // Los avisos de creado/editado/error se mantienen hasta cambiar de página
    $route() {
      this.teachersStore.clearFeedback();
    }
  }
};
</script>

<style>
* {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
  background-color: #f8f9fa;
  color: #333333;
  line-height: 1.6;
}

#app {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
}

.main-content {
  flex: 1;
  max-width: 1100px;
  width: 100%;
  margin: 0 auto;
  padding: 24px 16px;
}

.app-footer {
  text-align: center;
  padding: 20px;
  background-color: #ffffff;
  color: #666666;
  font-size: 14px;
  border-top: 1px solid #e9ecef;
  margin-top: 40px;
}
</style>
