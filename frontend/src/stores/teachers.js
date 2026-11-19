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
    detailError: null,
    saving: false,
    saveError: null,
    feedbackMessage: null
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
    },

    async createTeacher(teacherData) {
      this.saving = true;
      this.saveError = null;
      this.feedbackMessage = null;

      try {
        const response = await teacherService.create(teacherData);
        const created = response.profesor || response;

        // Añadir al listado local al principio y actualizar total
        this.items = [created, ...this.items];
        this.total += 1;
        this.totalPages = Math.max(1, Math.ceil(this.total / this.limit));

        this.feedbackMessage = 'Profesor creado correctamente';
        return created;
      } catch (err) {
        this.saveError = err.message || 'Error al crear el profesor';
        throw err;
      } finally {
        this.saving = false;
      }
    },

    async updateTeacher(id, teacherData) {
      this.saving = true;
      this.saveError = null;
      this.feedbackMessage = null;

      try {
        const response = await teacherService.update(id, teacherData);
        const updated = response.profesor || response;

        // Actualizar en selectedTeacher si coincide
        if (this.selectedTeacher && (this.selectedTeacher.id === id || this.selectedTeacher._id === id)) {
          this.selectedTeacher = { ...this.selectedTeacher, ...updated };
        }

        // Actualizar en el listado de items
        this.items = this.items.map((item) => {
          if (item.id === id || item._id === id) {
            return { ...item, ...updated };
          }
          return item;
        });

        this.feedbackMessage = 'Profesor actualizado correctamente';
        return updated;
      } catch (err) {
        this.saveError = err.message || 'Error al actualizar el profesor';
        throw err;
      } finally {
        this.saving = false;
      }
    },

    clearFeedback() {
      this.feedbackMessage = null;
      this.saveError = null;
    }
  }
});
