import { defineStore } from 'pinia';
import teacherService from '@/services/teacherService';

export const useTeachersStore = defineStore('teachers', {
  state: () => ({
    items: [],
    total: 0,
    page: 1,
    limit: 5,
    totalPages: 1,
    loading: false,
    error: null,
    selectedTeacher: null,
    selectedTeacherId: null,
    detailLoading: false,
    detailError: null
  }),

  actions: {
    async fetchTeachers(page = null) {
      if (page !== null) {
        this.page = page;
      }
      this.loading = true;
      this.error = null;

      try {
        const response = await teacherService.list({
          page: this.page,
          limit: this.limit
        });

        // La respuesta puede ser { profesores, total, page, limit } o un array directo
        let profesores = [];
        let total = 0;

        if (Array.isArray(response)) {
          profesores = response;
          total = response.length;
        } else if (response && typeof response === 'object') {
          profesores = response.profesores || response.items || response.data || [];
          total = response.total !== undefined ? response.total : profesores.length;
          if (response.page) this.page = Number(response.page);
          if (response.limit) this.limit = Number(response.limit);
        }

        this.items = profesores;
        this.total = total;
        this.totalPages = Math.max(1, Math.ceil(this.total / this.limit));
      } catch (err) {
        this.error = err.message || 'Error al cargar el listado de profesores';
        this.items = [];
      } finally {
        this.loading = false;
      }
    },

    async fetchTeacherById(id) {
      this.selectedTeacherId = id;
      this.detailLoading = true;
      this.detailError = null;

      try {
        const response = await teacherService.get(id);
        // La respuesta puede ser el objeto directo o { profesor: { ... } }
        this.selectedTeacher = response.profesor || response;
      } catch (err) {
        this.detailError = err.message || 'Error al cargar los detalles del profesor';
        this.selectedTeacher = null;
      } finally {
        this.detailLoading = false;
      }
    },

    selectTeacher(id) {
      return this.fetchTeacherById(id);
    },

    clearSelectedTeacher() {
      this.selectedTeacher = null;
      this.selectedTeacherId = null;
      this.detailError = null;
    }
  }
});
