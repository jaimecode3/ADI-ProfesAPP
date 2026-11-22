<template>
  <div id="app">
    <NavBar @open-login="showLoginModal = true" />

    <main class="main-content">
      <!-- Mensaje de sesión caducada -->
      <div
        v-if="sessionStore.sessionExpiredMessage"
        class="alert alert-warning"
        role="alert"
      >
        <span>{{ sessionStore.sessionExpiredMessage }}</span>
        <button
          type="button"
          class="close-alert-btn"
          @click="sessionStore.clearExpiredMessage()"
        >
          &times;
        </button>
      </div>

      <!-- Notificación de éxito (Feedback de crear/editar) -->
      <div
        v-if="teachersStore.feedbackMessage"
        class="alert alert-success"
        role="alert"
        data-testid="feedback-success-alert"
      >
        <span>{{ teachersStore.feedbackMessage }}</span>
        <button
          type="button"
          class="close-alert-btn"
          @click="teachersStore.clearFeedback()"
        >
          &times;
        </button>
      </div>

      <!-- Formulario de inicio de sesión -->
      <section v-if="!sessionStore.isAuthenticated && showLoginModal" class="login-section">
        <LoginForm
          :show-cancel="true"
          @login-success="handleLoginSuccess"
          @cancel="showLoginModal = false"
        />
      </section>

      <!-- Zona pública de la aplicación -->
      <section v-else class="public-view">
        <div class="welcome-box">
          <h2>Bienvenido a la Plataforma de Profesores</h2>
          <p>
            Explora las materias, profesores y opciones de reserva disponibles para alumnos.
          </p>

          <div v-if="sessionStore.isAuthenticated" class="user-status-card">
            <h3>Información de tu sesión</h3>
            <p><strong>Identificador:</strong> {{ sessionStore.user?.id }}</p>
            <p><strong>Email:</strong> {{ sessionStore.user?.email }}</p>
            <p><strong>Nombre:</strong> {{ sessionStore.user?.nombre }}</p>
            <p v-if="sessionStore.user?.nivel_educativo">
              <strong>Nivel educativo:</strong> {{ sessionStore.user.nivel_educativo }}
            </p>
          </div>
          <div v-else class="anonymous-notice">
            <p>
              Estás navegando en modo visitante. Puedes consultar libremente profesores u horarios.
            </p>
          </div>
        </div>

        <!-- Vista Crear Profesor -->
        <div v-if="currentView === 'create'" class="form-wrapper">
          <TeacherForm
            @save-success="handleSaveSuccess"
            @cancel="handleCancelForm"
          />
        </div>

        <!-- Vista Editar Profesor -->
        <div v-else-if="currentView === 'edit'" class="form-wrapper">
          <TeacherForm
            :teacher="editingTeacher"
            @save-success="handleSaveSuccess"
            @cancel="handleCancelForm"
          />
        </div>

        <!-- Vista Detalle de Profesor -->
        <div v-else-if="teachersStore.selectedTeacher || teachersStore.selectedTeacherId" class="detail-wrapper">
          <TeacherDetail
            :teacher-id="teachersStore.selectedTeacherId"
            @back="handleBackToList"
            @edit="handleStartEdit"
            @delete-success="handleDeleteSuccess"
          />
        </div>

        <!-- Vista Listado Público Paginado -->
        <div v-else class="list-wrapper">
          <div v-if="sessionStore.isAuthenticated" class="list-actions-bar">
            <button
              class="btn btn-create-teacher"
              @click="handleStartCreate"
              data-testid="btn-open-create-teacher"
            >
              ➕ Crear Profesor
            </button>
          </div>

          <TeacherList @select-teacher="handleSelectTeacher" />
        </div>
      </section>
    </main>
  </div>
</template>

<script>
import NavBar from '@/components/NavBar.vue';
import LoginForm from '@/components/LoginForm.vue';
import TeacherList from '@/components/TeacherList.vue';
import TeacherDetail from '@/components/TeacherDetail.vue';
import TeacherForm from '@/components/TeacherForm.vue';
import { useSessionStore } from '@/stores/session';
import { useTeachersStore } from '@/stores/teachers';

export default {
  name: 'App',
  components: {
    NavBar,
    LoginForm,
    TeacherList,
    TeacherDetail,
    TeacherForm
  },
  setup() {
    const sessionStore = useSessionStore();
    const teachersStore = useTeachersStore();
    return { sessionStore, teachersStore };
  },
  data() {
    return {
      showLoginModal: false,
      currentView: 'list', // 'list', 'create', 'edit'
      editingTeacher: null
    };
  },
  methods: {
    handleLoginSuccess() {
      this.showLoginModal = false;
    },
    handleSelectTeacher(id) {
      this.currentView = 'list';
    },
    handleBackToList() {
      this.currentView = 'list';
      this.teachersStore.clearSelectedTeacher();
    },
    handleStartCreate() {
      this.currentView = 'create';
      this.editingTeacher = null;
    },
    handleStartEdit(teacher) {
      this.editingTeacher = teacher;
      this.currentView = 'edit';
    },
    handleDeleteSuccess() {
      this.currentView = 'list';
      this.teachersStore.clearSelectedTeacher();
    },
    handleCancelForm() {
      if (this.currentView === 'edit') {
        this.currentView = 'detail';
      } else {
        this.currentView = 'list';
      }
      this.editingTeacher = null;
    },
    handleSaveSuccess(teacher) {
      if (this.currentView === 'edit') {
        this.currentView = 'detail';
      } else {
        this.currentView = 'list';
      }
      this.editingTeacher = null;
    }
  }
};
</script>

<style>
body {
  margin: 0;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
  background-color: #f8f9fa;
  color: #333;
}

.main-content {
  max-width: 900px;
  margin: 30px auto;
  padding: 0 16px;
}

.alert {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 18px;
  border-radius: 6px;
  margin-bottom: 24px;
}

.alert-warning {
  background-color: #fff3cd;
  color: #856404;
  border: 1px solid #ffeeba;
}

.alert-success {
  background-color: #def7ec;
  color: #03543f;
  border: 1px solid #bcf0da;
}

.close-alert-btn {
  background: none;
  border: none;
  font-size: 20px;
  cursor: pointer;
  color: inherit;
}

.welcome-box {
  background: #ffffff;
  padding: 30px;
  border-radius: 8px;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.08);
}

.user-status-card {
  margin-top: 24px;
  padding: 16px 20px;
  background-color: #e8f4fd;
  border-left: 4px solid #0066cc;
  border-radius: 4px;
}

.user-status-card h3 {
  margin-top: 0;
  color: #004085;
}

.anonymous-notice {
  margin-top: 20px;
  padding: 14px 18px;
  background-color: #f1f3f5;
  border-radius: 4px;
  color: #495057;
}

.detail-wrapper,
.list-wrapper,
.form-wrapper {
  margin-top: 25px;
}

.list-actions-bar {
  display: flex;
  justify-content: flex-end;
  margin-bottom: 12px;
}

.btn-create-teacher {
  background-color: #2b8a3e;
  color: white;
  padding: 10px 18px;
  font-weight: 600;
  border-radius: 6px;
  border: none;
  cursor: pointer;
  transition: background-color 0.15s;
}

.btn-create-teacher:hover {
  background-color: #237032;
}
</style>
