<template>
  <div class="teacher-detail-container">
    <div class="detail-actions-top">
      <button class="btn btn-back" @click="goBack" data-testid="btn-back">
        &larr; Volver al listado
      </button>
      <div class="detail-actions-right">
        <button
          v-if="sessionStore.isAuthenticated && teachersStore.selectedTeacher"
          class="btn btn-delete"
          @click="confirmDelete"
          data-testid="btn-detail-delete"
          :disabled="teachersStore.saving"
        >
          🗑️ Borrar
        </button>
        <button
          v-if="sessionStore.isAuthenticated && teachersStore.selectedTeacher"
          class="btn btn-edit"
          @click="handleEdit"
          data-testid="btn-edit-teacher"
          :disabled="teachersStore.saving"
        >
          ✏️ Editar Profesor
        </button>
        <span
          v-else-if="!sessionStore.isAuthenticated"
          class="guest-info-badge"
          data-testid="guest-permission-notice"
        >
          ℹ️ Inicia sesión para editar o borrar
        </span>
      </div>
    </div>

    <!-- Indicador de carga -->
    <div v-if="teachersStore.detailLoading" class="state-container loading-state" data-testid="detail-loading">
      <div class="spinner"></div>
      <p>Cargando información del profesor...</p>
    </div>

    <!-- Mensaje de error (no encontrado o fallo) -->
    <div v-else-if="teachersStore.detailError" class="state-container error-state" data-testid="detail-error">
      <div class="error-icon">⚠️</div>
      <p class="error-title">No se pudo cargar el detalle del profesor</p>
      <p class="error-text">{{ teachersStore.detailError }}</p>
      <button class="btn btn-retry" @click="handleRetry" data-testid="btn-detail-retry">
        Reintentar
      </button>
    </div>

    <!-- Detalle del profesor -->
    <div v-else-if="teachersStore.selectedTeacher" class="teacher-detail-card" data-testid="teacher-detail-card">
      <div class="detail-header">
        <div class="title-section">
          <h2>{{ formatName(teachersStore.selectedTeacher) }}</h2>
          <span v-if="teachersStore.selectedTeacher.email" class="detail-email">
            {{ teachersStore.selectedTeacher.email }}
          </span>
        </div>
        <div v-if="teachersStore.selectedTeacher.precio_hora" class="detail-price-box">
          <span class="price-amount">{{ teachersStore.selectedTeacher.precio_hora }}€</span>
          <span class="price-unit">/ hora</span>
        </div>
      </div>

      <div class="detail-body">
        <div class="detail-section">
          <h3>Nivel Educativo</h3>
          <p>{{ teachersStore.selectedTeacher.nivel_educativo || 'No especificado' }}</p>
        </div>

        <div class="detail-section">
          <h3>Materias Impartidas</h3>
          <div class="subjects-tags">
            <span
              v-for="(sub, idx) in getSubjectsList(teachersStore.selectedTeacher)"
              :key="idx"
              class="subject-tag"
            >
              {{ sub }}
            </span>
            <span v-if="getSubjectsList(teachersStore.selectedTeacher).length === 0" class="no-subjects">
              No especificadas
            </span>
          </div>
        </div>

        <div class="detail-section">
          <h3>Biografía / Descripción</h3>
          <p class="teacher-bio">
            {{ teachersStore.selectedTeacher.biografia || teachersStore.selectedTeacher.descripcion || 'Sin descripción disponible.' }}
          </p>
        </div>

        <div v-if="teachersStore.selectedTeacher.disponibilidad" class="detail-section">
          <h3>Disponibilidad</h3>
          <p>{{ teachersStore.selectedTeacher.disponibilidad }}</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { useTeachersStore } from '@/stores/teachers';
import { useSessionStore } from '@/stores/session';

export default {
  name: 'TeacherDetail',
  props: {
    teacherId: {
      type: [String, Number],
      default: null
    }
  },
  emits: ['back', 'edit', 'delete-success'],
  setup() {
    const teachersStore = useTeachersStore();
    const sessionStore = useSessionStore();
    return { teachersStore, sessionStore };
  },
  mounted() {
    if (this.teacherId && (!this.teachersStore.selectedTeacher || (this.teachersStore.selectedTeacher.id !== this.teacherId && this.teachersStore.selectedTeacher._id !== this.teacherId))) {
      this.teachersStore.fetchTeacherById(this.teacherId);
    }
  },
  methods: {
    goBack() {
      this.teachersStore.clearSelectedTeacher();
      this.$emit('back');
    },
    handleEdit() {
      this.$emit('edit', this.teachersStore.selectedTeacher);
    },
    async confirmDelete() {
      if (!this.teachersStore.selectedTeacher) return;
      const teacherName = this.formatName(this.teachersStore.selectedTeacher);
      const confirmFn = typeof window !== 'undefined' && window.confirm ? window.confirm : globalThis.confirm;
      const confirmed = confirmFn ? confirmFn(`¿Estás seguro de que deseas eliminar al profesor "${teacherName}"?`) : true;
      if (confirmed) {
        try {
          const id = this.teachersStore.selectedTeacher.id || this.teachersStore.selectedTeacher._id;
          await this.teachersStore.deleteTeacher(id);
          this.$emit('delete-success');
        } catch (err) {
          // El error se gestiona en teachersStore.saveError
        }
      }
    },
    handleRetry() {
      const idToFetch = this.teacherId || this.teachersStore.selectedTeacherId;
      if (idToFetch) {
        this.teachersStore.fetchTeacherById(idToFetch);
      }
    },
    formatName(teacher) {
      if (!teacher) return '';
      if (teacher.nombre && teacher.apellidos) {
        return `${teacher.nombre} ${teacher.apellidos}`;
      }
      return teacher.nombre || teacher.usuario || 'Profesor';
    },
    getSubjectsList(teacher) {
      if (!teacher) return [];
      if (Array.isArray(teacher.materias)) {
        return teacher.materias;
      }
      if (typeof teacher.materias === 'string' && teacher.materias.trim()) {
        return teacher.materias.split(',').map((s) => s.trim());
      }
      if (teacher.materia) {
        return [teacher.materia];
      }
      return [];
    }
  }
};
</script>

<style scoped>
.teacher-detail-container {
  margin-top: 15px;
}

.detail-actions-top {
  margin-bottom: 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.detail-actions-right {
  display: flex;
  gap: 10px;
  align-items: center;
}

.btn-delete {
  background-color: #fff5f5;
  color: #e53e3e;
  border: 1px solid #feb2b2;
}

.btn-delete:hover:not(:disabled) {
  background-color: #fed7d7;
}

.btn-edit {
  background-color: #3182ce;
  color: white;
}

.btn-edit:hover {
  background-color: #2b6cb0;
}

.guest-info-badge {
  font-size: 0.85rem;
  color: #718096;
  background-color: #edf2f7;
  padding: 6px 12px;
  border-radius: 4px;
}

.btn {
  padding: 8px 16px;
  border-radius: 6px;
  border: none;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.15s;
}

.btn-back {
  background-color: #edf2f7;
  color: #2d3748;
}

.btn-back:hover {
  background-color: #e2e8f0;
}

.state-container {
  text-align: center;
  padding: 40px 20px;
  background: #ffffff;
  border-radius: 8px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
}

.spinner {
  width: 36px;
  height: 36px;
  border: 4px solid #f3f3f3;
  border-top: 4px solid #0066cc;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin: 0 auto 15px auto;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.error-state {
  border: 1px solid #f5c6cb;
  background-color: #fdf7f7;
}

.error-icon {
  font-size: 28px;
  margin-bottom: 8px;
}

.error-title {
  font-weight: 600;
  color: #721c24;
  margin-bottom: 4px;
}

.error-text {
  color: #555;
  margin-bottom: 15px;
}

.btn-retry {
  background-color: #e53e3e;
  color: white;
}

.btn-retry:hover {
  background-color: #c53030;
}

.teacher-detail-card {
  background: #ffffff;
  border-radius: 8px;
  padding: 28px;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.06);
}

.detail-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  border-bottom: 1px solid #e2e8f0;
  padding-bottom: 18px;
  margin-bottom: 20px;
}

.title-section h2 {
  margin: 0 0 6px 0;
  color: #1a202c;
}

.detail-email {
  color: #718096;
  font-size: 0.95rem;
}

.detail-price-box {
  background: #ebf8ff;
  border: 1px solid #bee3f8;
  padding: 8px 14px;
  border-radius: 6px;
  text-align: center;
}

.price-amount {
  font-size: 1.4rem;
  font-weight: bold;
  color: #2b6cb0;
}

.price-unit {
  font-size: 0.85rem;
  color: #4a5568;
  margin-left: 3px;
}

.detail-section {
  margin-bottom: 20px;
}

.detail-section h3 {
  margin: 0 0 8px 0;
  font-size: 1rem;
  color: #4a5568;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.detail-section p {
  margin: 0;
  color: #2d3748;
  line-height: 1.5;
}

.teacher-bio {
  white-space: pre-line;
}

.subjects-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.subject-tag {
  background: #edf2f7;
  color: #2d3748;
  padding: 4px 10px;
  border-radius: 12px;
  font-size: 0.85rem;
}

.no-subjects {
  color: #a0aec0;
  font-style: italic;
}
</style>
