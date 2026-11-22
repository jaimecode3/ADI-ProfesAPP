<template>
  <div class="teacher-list-container">
    <div class="list-header">
      <h2>Profesores disponibles</h2>
      <p class="subtitle">Encuentra a los mejores profesionales para tus clases particulares</p>
    </div>

    <!-- Barra de búsqueda y filtros -->
    <div class="search-filter-card" data-testid="search-filter-card">
      <form class="search-form" @submit.prevent="handleSearch">
        <div class="filter-group">
          <label for="filter-nombre">Nombre:</label>
          <input
            id="filter-nombre"
            v-model="localFilters.nombre"
            type="text"
            placeholder="Buscar por nombre..."
            data-testid="input-filter-nombre"
          />
        </div>

        <div class="filter-group">
          <label for="filter-materia">Materia / Temática:</label>
          <input
            id="filter-materia"
            v-model="localFilters.materia"
            type="text"
            placeholder="Ej. Matemáticas, Física..."
            data-testid="input-filter-materia"
          />
        </div>

        <div class="filter-group">
          <label for="filter-nivel">Nivel Educativo:</label>
          <input
            id="filter-nivel"
            v-model="localFilters.nivel_educativo"
            type="text"
            placeholder="Ej. Primaria, ESO..."
            data-testid="input-filter-nivel"
          />
        </div>

        <div class="filter-actions">
          <button type="submit" class="btn btn-search" data-testid="btn-search">
            🔍 Buscar
          </button>
          <button
            v-if="hasFiltersApplied"
            type="button"
            class="btn btn-clear-filters"
            @click="handleClearFilters"
            data-testid="btn-clear-filters"
          >
            ✖ Limpiar filtros
          </button>
        </div>
      </form>
    </div>

    <!-- Indicador de carga -->
    <div v-if="teachersStore.loading" class="state-container loading-state" data-testid="loading-state">
      <div class="spinner"></div>
      <p>Cargando profesores...</p>
    </div>

    <!-- Mensaje de error con reintento -->
    <div v-else-if="teachersStore.error" class="state-container error-state" data-testid="error-state">
      <div class="error-icon">⚠️</div>
      <p class="error-text">{{ teachersStore.error }}</p>
      <button class="btn btn-retry" @click="handleRetry" data-testid="btn-retry">
        Reintentar
      </button>
    </div>

    <!-- Sin datos / Sin resultados tras búsqueda -->
    <div v-else-if="teachersStore.items.length === 0" class="state-container empty-state" data-testid="empty-state">
      <div class="empty-icon">ℹ️</div>
      <p class="empty-title">
        {{ hasFiltersApplied ? 'Sin resultados para la búsqueda' : 'No hay profesores disponibles' }}
      </p>
      <p class="empty-desc">
        {{ hasFiltersApplied ? 'No se encontraron profesores con los criterios especificados.' : 'Actualmente no hay profesores registrados o para esta página.' }}
      </p>
      <button
        v-if="hasFiltersApplied"
        class="btn btn-secondary mt-10"
        @click="handleClearFilters"
        data-testid="btn-empty-clear-filters"
      >
        Mostrar todos los profesores
      </button>
    </div>

    <!-- Lista de profesores -->
    <div v-else class="teachers-content" data-testid="teachers-content">
      <div class="teachers-grid">
        <div
          v-for="teacher in teachersStore.items"
          :key="teacher.id || teacher._id"
          class="teacher-card"
          data-testid="teacher-card"
          @click="selectTeacher(teacher)"
        >
          <div class="card-header">
            <h3 class="teacher-name">
              {{ formatTeacherName(teacher) }}
            </h3>
            <span v-if="teacher.precio_hora" class="teacher-price">
              {{ teacher.precio_hora }}€/h
            </span>
          </div>

          <div class="card-body">
            <div class="subjects-container">
              <span class="label">Materias:</span>
              <div class="subjects-tags">
                <span
                  v-for="(sub, idx) in getSubjectsList(teacher)"
                  :key="idx"
                  class="subject-tag"
                >
                  {{ sub }}
                </span>
                <span v-if="getSubjectsList(teacher).length === 0" class="no-subjects">
                  No especificadas
                </span>
              </div>
            </div>

            <p v-if="teacher.nivel_educativo || teacher.nivel_educativo_imparte" class="teacher-level">
              <span class="label">Nivel:</span> {{ teacher.nivel_educativo || teacher.nivel_educativo_imparte }}
            </p>
          </div>

          <div class="card-footer">
            <button
              v-if="sessionStore.isAuthenticated"
              class="btn btn-delete"
              @click.stop="confirmDelete(teacher)"
              data-testid="btn-delete-teacher"
              :disabled="teachersStore.saving"
            >
              🗑️ Borrar
            </button>
            <button class="btn btn-detail" @click.stop="selectTeacher(teacher)" data-testid="btn-view-detail">
              Ver detalle
            </button>
          </div>
        </div>
      </div>

      <!-- Paginación -->
      <div class="pagination-container" data-testid="pagination-container">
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
</template>

<script>
import { useTeachersStore } from '@/stores/teachers';
import { useSessionStore } from '@/stores/session';

export default {
  name: 'TeacherList',
  emits: ['select-teacher'],
  setup() {
    const teachersStore = useTeachersStore();
    const sessionStore = useSessionStore();
    return { teachersStore, sessionStore };
  },
  data() {
    return {
      localFilters: {
        nombre: this.teachersStore.filters.nombre || '',
        materia: this.teachersStore.filters.materia || '',
        nivel_educativo: this.teachersStore.filters.nivel_educativo || ''
      }
    };
  },
  computed: {
    hasFiltersApplied() {
      return this.teachersStore.hasActiveFilters();
    }
  },
  mounted() {
    if (this.teachersStore.items.length === 0 && !this.teachersStore.loading) {
      this.teachersStore.fetchTeachers();
    }
  },
  methods: {
    handleSearch() {
      this.teachersStore.setFilters({ ...this.localFilters });
    },
    handleClearFilters() {
      this.localFilters = {
        nombre: '',
        materia: '',
        nivel_educativo: ''
      };
      this.teachersStore.clearFilters();
    },
    handleRetry() {
      this.teachersStore.fetchTeachers(this.teachersStore.page);
    },
    changePage(newPage) {
      if (newPage >= 1 && newPage <= this.teachersStore.totalPages) {
        this.teachersStore.fetchTeachers(newPage);
      }
    },
    selectTeacher(teacher) {
      const id = teacher.id || teacher._id;
      this.$emit('select-teacher', id);
      this.teachersStore.fetchTeacherById(id);
    },
    async confirmDelete(teacher) {
      const id = teacher.id || teacher._id;
      const teacherName = this.formatTeacherName(teacher);
      const confirmFn = typeof window !== 'undefined' && window.confirm ? window.confirm : globalThis.confirm;
      const confirmed = confirmFn ? confirmFn(`¿Estás seguro de que deseas eliminar al profesor "${teacherName}"?`) : true;
      if (confirmed) {
        try {
          await this.teachersStore.deleteTeacher(id);
        } catch (err) {
          // El error se gestiona en teachersStore.saveError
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
  margin-top: 20px;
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

/* Buscador */
.search-filter-card {
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 16px 20px;
  margin-bottom: 24px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
}

.search-form {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 14px;
  align-items: flex-end;
}

.filter-group {
  display: flex;
  flex-direction: column;
}

.filter-group label {
  font-size: 0.85rem;
  font-weight: 600;
  color: #4a5568;
  margin-bottom: 5px;
}

.filter-group input {
  padding: 8px 12px;
  border: 1px solid #cbd5e0;
  border-radius: 6px;
  font-size: 0.9rem;
}

.filter-actions {
  display: flex;
  gap: 8px;
  align-items: center;
}

.btn-search {
  background-color: #2b6cb0;
  color: white;
  padding: 8px 14px;
}

.btn-search:hover {
  background-color: #2c5282;
}

.btn-clear-filters {
  background-color: #edf2f7;
  color: #4a5568;
  padding: 8px 12px;
}

.btn-clear-filters:hover {
  background-color: #e2e8f0;
}

.mt-10 {
  margin-top: 12px;
}

.state-container {
  text-align: center;
  padding: 40px 20px;
  background: #ffffff;
  border-radius: 8px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
  margin: 20px 0;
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

.error-text {
  color: #721c24;
  margin-bottom: 15px;
}

.empty-state {
  border: 1px solid #bee5eb;
  background-color: #f8fcfd;
}

.empty-icon {
  font-size: 28px;
  margin-bottom: 8px;
}

.empty-title {
  font-weight: 600;
  color: #0c5460;
  margin-bottom: 4px;
}

.empty-desc {
  color: #6c757d;
  margin: 0;
}

.teachers-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 20px;
  margin-bottom: 25px;
}

.teacher-card {
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 18px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  box-shadow: 0 2px 4px rgba(0,0,0,0.04);
  transition: transform 0.15s ease, box-shadow 0.15s ease;
  cursor: pointer;
}

.teacher-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 8px rgba(0,0,0,0.08);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 12px;
}

.teacher-name {
  margin: 0;
  font-size: 1.15rem;
  color: #1a202c;
}

.teacher-price {
  font-weight: bold;
  color: #2b6cb0;
  font-size: 1.05rem;
}

.card-body {
  margin-bottom: 15px;
}

.label {
  font-size: 0.85rem;
  color: #718096;
  font-weight: 600;
}

.subjects-container {
  margin-bottom: 10px;
}

.subjects-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 5px;
}

.subject-tag {
  background: #edf2f7;
  color: #4a5568;
  padding: 3px 8px;
  border-radius: 12px;
  font-size: 0.8rem;
}

.no-subjects {
  font-size: 0.85rem;
  color: #a0aec0;
  font-style: italic;
}

.teacher-level {
  font-size: 0.88rem;
  color: #4a5568;
  margin: 0;
}

.card-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-top: 1px solid #edf2f7;
  padding-top: 10px;
}

.btn {
  padding: 8px 14px;
  border-radius: 5px;
  border: none;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.15s;
}

.btn-detail {
  background-color: #3182ce;
  color: white;
}

.btn-detail:hover {
  background-color: #2b6cb0;
}

.btn-delete {
  background-color: #fff5f5;
  color: #e53e3e;
  border: 1px solid #feb2b2;
}

.btn-delete:hover:not(:disabled) {
  background-color: #fed7d7;
}

.btn-secondary {
  background-color: #4a5568;
  color: white;
}

.btn-secondary:hover {
  background-color: #2d3748;
}

.btn-retry {
  background-color: #e53e3e;
  color: white;
}

.btn-retry:hover {
  background-color: #c53030;
}

.pagination-container {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 15px;
  margin-top: 25px;
}

.btn-page {
  background-color: #edf2f7;
  color: #2d3748;
}

.btn-page:hover:not(:disabled) {
  background-color: #e2e8f0;
}

.btn-page:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.pagination-info {
  font-weight: 500;
  color: #4a5568;
}
</style>
