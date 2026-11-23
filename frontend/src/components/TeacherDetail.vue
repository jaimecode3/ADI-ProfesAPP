<template>
  <div class="teacher-detail-container">
    <div class="detail-actions-top">
      <el-button class="btn btn-back" @click="goBack" data-testid="btn-back">
        &larr; Volver al listado
      </el-button>
      <div class="detail-actions-right">
        <el-button
          v-if="canModify"
          type="danger"
          class="btn btn-delete"
          @click="openDeleteDialog"
          data-testid="btn-detail-delete"
          :disabled="teachersStore.saving"
        >
          🗑️ Borrar
        </el-button>
        <el-button
          v-if="canModify"
          type="primary"
          class="btn btn-edit"
          @click="handleEdit"
          data-testid="btn-edit-teacher"
          :disabled="teachersStore.saving"
        >
          ✏️ Editar Profesor
        </el-button>
        <span
          v-else-if="!sessionStore.isAuthenticated"
          class="guest-info-badge"
          data-testid="guest-permission-notice"
        >
          ℹ️ Inicia sesión para editar o borrar
        </span>
      </div>
    </div>

    <!-- Indicador de carga con el-skeleton -->
    <div v-if="teachersStore.detailLoading" class="state-container loading-state" data-testid="detail-loading">
      <el-skeleton :rows="6" animated />
    </div>

    <!-- Mensaje de error (no encontrado o fallo) con el-result -->
    <div v-else-if="teachersStore.detailError" class="state-container error-state" data-testid="detail-error">
      <el-result
        icon="error"
        title="No se pudo cargar el detalle del profesor"
        :sub-title="teachersStore.detailError"
      >
        <template #extra>
          <el-button type="primary" class="btn btn-retry" @click="handleRetry" data-testid="btn-detail-retry">
            Reintentar
          </el-button>
        </template>
      </el-result>
    </div>

    <!-- Detalle del profesor con el-card -->
    <el-card v-else-if="teachersStore.selectedTeacher" class="teacher-detail-card" data-testid="teacher-detail-card" shadow="hover">
      <template #header>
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
      </template>

      <div class="detail-body">
        <div class="detail-section">
          <h3>Nivel Educativo</h3>
          <p>{{ teachersStore.selectedTeacher.nivel_educativo || teachersStore.selectedTeacher.nivel_educativo_imparte || 'No especificado' }}</p>
        </div>

        <div class="detail-section">
          <h3>Materias Impartidas</h3>
          <div class="subjects-tags">
            <el-tag
              v-for="(sub, idx) in getSubjectsList(teachersStore.selectedTeacher)"
              :key="idx"
              class="subject-tag"
              style="margin-right: 6px; margin-bottom: 6px"
            >
              {{ sub }}
            </el-tag>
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

        <div class="detail-section" data-testid="teacher-slots-section">
          <h3>Franjas horarias disponibles</h3>
          <div v-if="teachersStore.slotsLoading" data-testid="slots-loading">
            <el-skeleton :rows="3" animated />
          </div>
          <div v-else-if="teachersStore.slotsError" data-testid="slots-error">
            <el-alert :title="teachersStore.slotsError" type="error" show-icon />
            <el-button type="primary" size="small" style="margin-top: 8px" data-testid="btn-slots-retry" @click="reloadSlots">
              Reintentar
            </el-button>
          </div>
          <ul v-else-if="teachersStore.slots.length" class="slots-list" data-testid="slots-list">
            <li v-for="slot in teachersStore.slots" :key="slot.id">
              {{ formatSlot(slot) }}
            </li>
          </ul>
          <el-empty v-else description="Sin franjas disponibles actualmente." data-testid="slots-empty" />
        </div>

        <div class="detail-section" data-testid="reserva-section">
          <ReservaForm
            v-if="sessionStore.isAuthenticated"
            :teacher-id="teacherId || teachersStore.selectedTeacherId"
            :slots="teachersStore.slots"
            @reserva-success="onReservaSuccess"
          />
          <el-alert
            v-else
            title="Inicia sesión para reservar"
            description="Debes iniciar sesión para poder reservar una franja con este profesor."
            type="info"
            show-icon
            data-testid="login-to-book-notice"
          />
          <span v-if="reservaFeedback" class="reserva-feedback" data-testid="reserva-feedback">{{ reservaFeedback }}</span>
        </div>
      </div>
    </el-card>

    <!-- Diálogo de confirmación de borrado -->
    <el-dialog
      v-model="deleteDialogVisible"
      title="Confirmar eliminación"
      width="420px"
    >
      <span>¿Estás seguro de que deseas eliminar al profesor "{{ teacherToDeleteName }}"?</span>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="deleteDialogVisible = false">Cancelar</el-button>
          <el-button type="danger" :loading="teachersStore.saving" @click="confirmDelete">
            Confirmar eliminación
          </el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script>
import { useTeachersStore } from '@/stores/teachers';
import { useSessionStore } from '@/stores/session';
import { useReservasStore } from '@/stores/reservas';
import ReservaForm from '@/components/ReservaForm.vue';
import { formatSlotRange } from '@/utils/formatSlot';
import { ElMessage } from 'element-plus';

export default {
  name: 'TeacherDetail',
  components: { ReservaForm },
  props: {
    teacherId: {
      type: [String, Number],
      default: null
    }
  },
  emits: ['back', 'edit', 'delete-success', 'not-found'],
  setup() {
    const teachersStore = useTeachersStore();
    const sessionStore = useSessionStore();
    const reservasStore = useReservasStore();
    return { teachersStore, sessionStore, reservasStore };
  },
  data() {
    return {
      deleteDialogVisible: false,
      reservaFeedback: ''
    };
  },
  computed: {
    teacherToDeleteName() {
      return this.formatName(this.teachersStore.selectedTeacher);
    },
    canModify() {
      const t = this.teachersStore.selectedTeacher;
      if (!t || !this.sessionStore.isAuthenticated) return false;
      if (!t.id_usuario) return true;
      const uid = this.sessionStore.user && this.sessionStore.user.id;
      return Boolean(uid) && String(t.id_usuario) === String(uid);
    }
  },
  watch: {
    // Al cambiar de profesor sin desmontar el componente, recargar detalle y franjas
    teacherId() {
      this.loadDetailAndSlots();
    }
  },
  mounted() {
    this.loadDetailAndSlots();
  },
  methods: {
    async loadDetailAndSlots() {
      const id = this.teacherId || this.teachersStore.selectedTeacherId;
      if (!id) return;
      const needsTeacher = !this.teachersStore.selectedTeacher ||
        (String(this.teachersStore.selectedTeacher.id) !== String(id) && String(this.teachersStore.selectedTeacher._id) !== String(id));
      if (needsTeacher) {
        try {
          await this.teachersStore.fetchTeacherById(id);
        } catch (err) {
          if (err?.status === 404) this.$emit('not-found');
          return;
        }
      }
      await this.teachersStore.fetchTeacherSlots(id);
    },
    reloadSlots() {
      const id = this.teacherId || this.teachersStore.selectedTeacherId;
      if (id) this.teachersStore.fetchTeacherSlots(id);
    },
    onReservaSuccess(created) {
      this.reservaFeedback = '';
      if (typeof document !== 'undefined') ElMessage.success('Reserva creada correctamente');
      else this.reservaFeedback = 'Reserva creada correctamente';
    },
    goBack() {
      this.teachersStore.clearSelectedTeacher();
      this.$emit('back');
    },
    handleEdit() {
      const t = this.teachersStore.selectedTeacher;
      if (!t) return;
      this.$emit('edit', t.id || t._id);
    },
    openDeleteDialog() {
      this.deleteDialogVisible = true;
    },
    async confirmDelete() {
      if (!this.teachersStore.selectedTeacher) return;
      this.deleteDialogVisible = false;

      const confirmFn = typeof window !== 'undefined' && window.confirm ? window.confirm : (typeof globalThis !== 'undefined' && globalThis.confirm ? globalThis.confirm : null);
      if (confirmFn) {
        const confirmed = confirmFn(`¿Estás seguro de que deseas eliminar al profesor "${this.teacherToDeleteName}"?`);
        if (!confirmed) return;
      }

      try {
        const id = this.teachersStore.selectedTeacher.id || this.teachersStore.selectedTeacher._id;
        await this.teachersStore.deleteTeacher(id);
        this.$emit('delete-success');
      } catch (err) {
        // El error se gestiona en teachersStore.saveError
      }
    },
    handleRetry() {
      this.loadDetailAndSlots();
    },
    formatSlot(slot) {
      return formatSlotRange(slot);
    },
    formatName(teacher) {
      if (!teacher) return '';
      if (teacher.nombre && teacher.apellidos) {
        return `${teacher.nombre} ${teacher.apellidos}`;
      }
      if (teacher.nombre && teacher.apellido) {
        return `${teacher.nombre} ${teacher.apellido}`;
      }
      return teacher.nombre || teacher.email || 'Profesor';
    },
    getSubjectsList(teacher) {
      if (!teacher) return [];
      if (Array.isArray(teacher.materias) && teacher.materias.length) {
        return teacher.materias;
      }
      if (Array.isArray(teacher.areas_ensenanza) && teacher.areas_ensenanza.length) {
        return teacher.areas_ensenanza;
      }
      if (typeof teacher.tematica_imparte === 'string' && teacher.tematica_imparte) {
        return teacher.tematica_imparte.split(',').map(s => s.trim()).filter(Boolean);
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
  max-width: 800px;
  margin: 0 auto;
}

.detail-actions-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.detail-actions-right {
  display: flex;
  gap: 10px;
  align-items: center;
}

.detail-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.title-section h2 {
  margin: 0 0 4px 0;
  color: #1a202c;
}

.detail-email {
  color: #718096;
  font-size: 0.9rem;
}

.detail-price-box {
  background: #ebf8ff;
  color: #2b6cb0;
  padding: 6px 14px;
  border-radius: 6px;
  font-weight: 600;
}

.price-amount {
  font-size: 1.25rem;
}

.detail-section {
  margin-bottom: 18px;
}

.detail-section h3 {
  font-size: 1rem;
  color: #4a5568;
  margin-bottom: 6px;
}

.guest-info-badge {
  font-size: 0.85rem;
  color: #718096;
  background: #edf2f7;
  padding: 6px 12px;
  border-radius: 4px;
}
</style>
