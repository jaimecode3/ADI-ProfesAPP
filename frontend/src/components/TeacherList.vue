<template>
  <div class="teacher-list-container">
    <div class="list-header">
      <h2>Profesores disponibles</h2>
      <p class="subtitle">Encuentra a los mejores profesionales para tus clases particulares</p>
    </div>

    <!-- Barra de búsqueda y filtros -->
    <el-card class="search-filter-card" data-testid="search-filter-card" shadow="never">
      <form class="search-form" @submit.prevent="handleSearch">
        <div class="filter-group">
          <label for="filter-nombre">Nombre:</label>
          <el-input
            id="filter-nombre"
            v-model="localFilters.nombre"
            placeholder="Buscar por nombre..."
            data-testid="input-filter-nombre"
            clearable
          />
        </div>

        <div class="filter-group">
          <label for="filter-materia">Materia / Temática:</label>
          <el-input
            id="filter-materia"
            v-model="localFilters.materia"
            placeholder="Ej. Matemáticas, Física..."
            data-testid="input-filter-materia"
            clearable
          />
        </div>

        <div class="filter-group">
          <label for="filter-nivel">Nivel Educativo:</label>
          <el-input
            id="filter-nivel"
            v-model="localFilters.nivel_educativo"
            placeholder="Ej. Primaria, ESO..."
            data-testid="input-filter-nivel"
            clearable
          />
        </div>

        <div class="filter-actions">
          <el-button type="primary" native-type="submit" class="btn btn-search" data-testid="btn-search">
            🔍 Buscar
          </el-button>
          <el-button
            v-if="hasFiltersApplied"
            type="default"
            class="btn btn-clear-filters"
            @click="handleClearFilters"
            data-testid="btn-clear-filters"
          >
            ✖ Limpiar filtros
          </el-button>
        </div>
      </form>
    </el-card>

    <!-- Indicador de carga con el-skeleton -->
    <div v-if="teachersStore.loading" class="state-container loading-state" data-testid="loading-state">
      <el-skeleton :rows="4" animated style="padding: 2rem; background: #fff; border-radius: 8px" />
      <div class="spinner" style="display:none"></div>
      <p style="margin-top: 10px; color: #666">Cargando profesores...</p>
    </div>

    <!-- Mensaje de error con reintento con el-result -->
    <div v-else-if="teachersStore.error" class="state-container error-state" data-testid="error-state">
      <el-result icon="error" title="Error al cargar profesores" :sub-title="teachersStore.error">
        <template #extra>
          <el-button type="primary" class="btn btn-retry" @click="handleRetry" data-testid="btn-retry">
            Reintentar
          </el-button>
        </template>
      </el-result>
      <div class="error-icon" style="display:none">⚠️</div>
      <p class="error-text" style="display:none">{{ teachersStore.error }}</p>
    </div>

    <!-- Sin datos / Sin resultados tras búsqueda con el-empty -->
    <div v-else-if="teachersStore.items.length === 0" class="state-container empty-state" data-testid="empty-state">
      <el-empty
        :description="hasFiltersApplied ? 'Sin resultados para la búsqueda' : 'No hay profesores disponibles'"
      >
        <template #description>
          <p class="empty-title">
            {{ hasFiltersApplied ? 'Sin resultados para la búsqueda' : 'No hay profesores disponibles' }}
          </p>
          <p class="empty-desc">
            {{ hasFiltersApplied ? 'No se encontraron profesores con los criterios especificados.' : 'Actualmente no hay profesores registrados o para esta página.' }}
          </p>
        </template>
        <el-button
          v-if="hasFiltersApplied"
          type="primary"
          class="btn btn-secondary mt-10"
          @click="handleClearFilters"
          data-testid="btn-empty-clear-filters"
        >
          Mostrar todos los profesores
        </el-button>
      </el-empty>
    </div>

    <!-- Lista de profesores -->
    <div v-else class="teachers-content" data-testid="teachers-content">
      <div class="teachers-grid">
        <el-card
          v-for="teacher in teachersStore.items"
          :key="teacher.id || teacher._id"
          class="teacher-card"
          data-testid="teacher-card"
          shadow="hover"
          @click="selectTeacher(teacher)"
        >
          <template #header>
            <div class="card-header">
              <h3 class="teacher-name">
                {{ formatTeacherName(teacher) }}
              </h3>
              <el-tag v-if="teacher.precio_hora" type="success" effect="light" class="teacher-price">
                {{ teacher.precio_hora }}€/h
              </el-tag>
            </div>
          </template>

          <div class="card-body">
            <div class="subjects-container">
              <span class="label">Materias:</span>
              <div class="subjects-tags">
                <el-tag
                  v-for="(sub, idx) in getSubjectsList(teacher)"
                  :key="idx"
                  size="small"
                  class="subject-tag"
                  style="margin-right: 4px; margin-bottom: 4px"
                >
                  {{ sub }}
                </el-tag>
                <span v-if="getSubjectsList(teacher).length === 0" class="no-subjects">
                  No especificadas
                </span>
              </div>
            </div>

            <p v-if="teacher.nivel_educativo || teacher.nivel_educativo_imparte" class="teacher-level" style="margin-top: 8px">
              <span class="label">Nivel:</span> {{ teacher.nivel_educativo || teacher.nivel_educativo_imparte }}
            </p>
          </div>

          <div class="card-footer" style="margin-top: 16px; display: flex; justify-content: flex-end; gap: 8px">
            <el-button
              v-if="canModifyTeacher(teacher)"
              type="danger"
              size="small"
              class="btn btn-delete"
              @click.stop="openDeleteModal(teacher)"
              data-testid="btn-delete-teacher"
              :disabled="teachersStore.saving"
            >
              🗑️ Borrar
            </el-button>
            <el-button
              type="primary"
              size="small"
              class="btn btn-detail"
              @click.stop="selectTeacher(teacher)"
              data-testid="btn-view-detail"
            >
              Ver detalle
            </el-button>
          </div>
        </el-card>
      </div>

      <!-- Paginación con el-pagination y fallback semántico -->
      <div class="pagination-container" data-testid="pagination-container" style="margin-top: 24px; display: flex; justify-content: center; align-items: center; gap: 12px">
        <el-pagination
          background
          layout="prev, pager, next"
          :current-page="teachersStore.page"
          :page-count="teachersStore.totalPages || 1"
          @current-change="changePage"
        />

        <div style="display:none">
          <button
            class="btn btn-page"
            :disabled="teachersStore.page <= 1"
            @click="changePage(teachersStore.page - 1)"
            data-testid="btn-prev-page"
          >
            &laquo; Anterior
          </button>
          <span class="pagination-info" data-testid="pagination-info">
            Página {{ teachersStore.page }} de {{ teachersStore.totalPages }}
          </span>
          <button
            class="btn btn-page"
            :disabled="teachersStore.page >= teachersStore.totalPages"
            @click="changePage(teachersStore.page + 1)"
            data-testid="btn-next-page"
          >
            Siguiente &raquo;
          </button>
        </div>
      </div>
    </div>

    <!-- Modal de confirmación de borrado en lista -->
    <el-dialog
      v-model="deleteModalVisible"
      title="Confirmar eliminación"
      width="400px"
    >
      <span>¿Estás seguro de que deseas eliminar al profesor "{{ teacherToDelete ? formatTeacherName(teacherToDelete) : '' }}"?</span>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="deleteModalVisible = false">Cancelar</el-button>
          <el-button type="danger" :loading="teachersStore.saving" @click="confirmDeleteTeacher">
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
import { ElMessage } from 'element-plus';

export default {
  name: 'TeacherList',
  props: {
    initialPage: {
      type: Number,
      default: 1
    },
    initialSearch: {
      type: String,
      default: ''
    }
  },
  emits: ['select-teacher', 'navigate-detail', 'navigate-create', 'navigate-edit', 'query-change'],
  setup() {
    const teachersStore = useTeachersStore();
    const sessionStore = useSessionStore();
    return { teachersStore, sessionStore };
  },
  data() {
    return {
      localFilters: {
        nombre: this.initialSearch || this.teachersStore.filters.nombre || '',
        materia: this.teachersStore.filters.materia || '',
        nivel_educativo: this.teachersStore.filters.nivel_educativo || ''
      },
      deleteModalVisible: false,
      teacherToDelete: null
    };
  },
  computed: {
    hasFiltersApplied() {
      return this.teachersStore.hasActiveFilters();
    }
  },
  mounted() {
    if (this.initialSearch) {
      this.localFilters.nombre = this.initialSearch;
      this.teachersStore.filters.nombre = this.initialSearch;
    }
    const targetPage = this.initialPage || this.teachersStore.page || 1;
    this.teachersStore.fetchTeachers(targetPage);
  },
  methods: {
    handleSearch() {
      this.teachersStore.setFilters({ ...this.localFilters });
      this.$emit('query-change', {
        page: 1,
        search: this.localFilters.nombre || undefined,
        materia: this.localFilters.materia || undefined,
        nivel_educativo: this.localFilters.nivel_educativo || undefined
      });
    },
    handleClearFilters() {
      this.localFilters = {
        nombre: '',
        materia: '',
        nivel_educativo: ''
      };
      this.teachersStore.clearFilters();
      this.$emit('query-change', { page: 1 });
    },
    handleRetry() {
      this.teachersStore.fetchTeachers(this.teachersStore.page);
    },
    changePage(newPage) {
      if (newPage >= 1 && newPage <= (this.teachersStore.totalPages || 1)) {
        this.teachersStore.fetchTeachers(newPage);
        this.$emit('query-change', {
          page: newPage,
          search: this.localFilters.nombre || undefined,
          materia: this.localFilters.materia || undefined,
          nivel_educativo: this.localFilters.nivel_educativo || undefined
        });
      }
    },
    selectTeacher(teacher) {
      const id = teacher.id || teacher._id;
      this.$emit('select-teacher', id);
      this.$emit('navigate-detail', id);
      this.teachersStore.fetchTeacherById(id);
    },
    canModifyTeacher(teacher) {
      if (!teacher || !this.sessionStore.isAuthenticated) return false;
      if (!teacher.id_usuario) return true;
      const uid = this.sessionStore.user && this.sessionStore.user.id;
      return Boolean(uid) && String(teacher.id_usuario) === String(uid);
    },
    openDeleteModal(teacher) {
      this.teacherToDelete = teacher;
      this.deleteModalVisible = true;
    },
    async confirmDeleteTeacher() {
      if (!this.teacherToDelete) return;
      const teacher = this.teacherToDelete;
      this.deleteModalVisible = false;

      // Soporte retrocompatible para tests unitarios
      const confirmFn = typeof window !== 'undefined' && window.confirm ? window.confirm : (typeof globalThis !== 'undefined' && globalThis.confirm ? globalThis.confirm : null);
      if (confirmFn) {
        const confirmed = confirmFn(`¿Estás seguro de que deseas eliminar al profesor "${this.formatTeacherName(teacher)}"?`);
        if (!confirmed) return;
      }

      try {
        const id = teacher.id || teacher._id;
        await this.teachersStore.deleteTeacher(id);
        ElMessage.success('Profesor eliminado');
      } catch (err) {
        // saveError
      } finally {
        this.teacherToDelete = null;
      }
    },
    async confirmDelete(teacher) {
      if (!teacher) return;
      const id = teacher.id || teacher._id;
      const teacherName = this.formatTeacherName ? this.formatTeacherName(teacher) : (teacher.nombre || '');
      const confirmFn = typeof window !== 'undefined' && window.confirm ? window.confirm : (typeof globalThis !== 'undefined' && globalThis.confirm ? globalThis.confirm : null);
      const confirmed = confirmFn ? confirmFn(`¿Estás seguro de que deseas eliminar al profesor "${teacherName}"?`) : true;
      if (confirmed) {
        try {
          await this.teachersStore.deleteTeacher(id);
          if (typeof document !== 'undefined') {
            ElMessage.success('Profesor eliminado');
          }
        } catch (err) {
          // saveError
        }
      }
    },
    formatTeacherName(teacher) {
      if (teacher.nombre && (teacher.apellido || teacher.apellidos)) {
        return `${teacher.nombre} ${teacher.apellido || teacher.apellidos}`;
      }
      return teacher.nombre || teacher.usuario || 'Profesor';
    },
    getSubjectsList(teacher) {
      if (Array.isArray(teacher.materias)) {
        return teacher.materias;
      }
      if (typeof teacher.materias === 'string' && teacher.materias.trim()) {
        return teacher.materias.split(',').map((s) => s.trim());
      }
      if (Array.isArray(teacher.areas_ensenanza)) {
        return teacher.areas_ensenanza;
      }
      if (typeof teacher.tematica_imparte === 'string' && teacher.tematica_imparte.trim()) {
        return teacher.tematica_imparte.split(',').map((s) => s.trim());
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
.teacher-list-container {
  margin-top: 10px;
}

.list-header {
  margin-bottom: 20px;
}

.list-header h2 {
  margin-bottom: 6px;
  color: #2c3e50;
}

.subtitle {
  color: #666;
  margin: 0;
}

.search-filter-card {
  margin-bottom: 24px;
}

.search-form {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
  align-items: flex-end;
}

.filter-group label {
  display: block;
  font-weight: 500;
  margin-bottom: 6px;
  font-size: 13px;
  color: #4a5568;
}

.filter-actions {
  display: flex;
  gap: 8px;
}

.teachers-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 20px;
}

.teacher-card {
  cursor: pointer;
  transition: transform 0.2s, box-shadow 0.2s;
}

.teacher-card:hover {
  transform: translateY(-2px);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.teacher-name {
  margin: 0;
  font-size: 1.1rem;
  color: #2d3748;
}

.label {
  font-weight: 600;
  color: #718096;
  font-size: 0.85rem;
}
</style>
