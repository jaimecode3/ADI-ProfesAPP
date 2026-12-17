import { defineStore } from 'pinia';
import teacherService from '@/services/teacherService';

export const useTeachersStore = defineStore('teachers', {
  state: () => ({
    items: [],
    total: 0,
    page: 1,
    limit: 6,
    totalPages: 1,
    hasMore: true,
    loading: false,
    error: null,
    loadingMore: false,
    moreError: null,
    refreshing: false,
    selectedTeacher: null,
    selectedTeacherId: null,
    detailLoading: false,
    detailError: null,
    slots: [],
    slotsTeacherId: null,
    slotsLoading: false,
    slotsError: null,
    saving: false,
    saveError: null,
    feedbackMessage: null,
    filters: {
      nombre: '',
      materia: '',
      nivel_educativo: ''
    }
  }),

  actions: {
    hasActiveFilters() {
      return Boolean(
        (this.filters.nombre && this.filters.nombre.trim()) ||
        (this.filters.materia && this.filters.materia.trim()) ||
        (this.filters.nivel_educativo && this.filters.nivel_educativo.trim())
      );
    },

    async fetchTeachers(page = null) {
      if (page !== null) {
        this.page = page;
      }
      this.loading = true;
      this.error = null;

      try {
        let response;
        if (this.hasActiveFilters()) {
          response = await teacherService.search({
            nombre: this.filters.nombre?.trim() || undefined,
            materia: this.filters.materia?.trim() || undefined,
            nivel_educativo: this.filters.nivel_educativo?.trim() || undefined,
            page: this.page,
            limit: this.limit
          });
        } else {
          response = await teacherService.list({
            page: this.page,
            limit: this.limit
          });
        }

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
        this.hasMore = this.items.length < this.total;
        this.moreError = null;
      } catch (err) {
        // En búsqueda, si el backend responde 404 significa que no hay profesores con esos filtros
        if (err && err.status === 404) {
          this.items = [];
          this.total = 0;
          this.totalPages = 1;
          this.hasMore = false;
        } else {
          this.error = err.message || 'Error al cargar el listado de profesores';
          this.items = [];
        }
      } finally {
        this.loading = false;
      }
    },

    async fetchNextPage() {
      if (this.loading || this.loadingMore || this.refreshing || !this.hasMore) return;
      this.loadingMore = true;
      this.moreError = null;
      const nextPage = this.page + 1;
      try {
        let response;
        if (this.hasActiveFilters()) {
          response = await teacherService.search({
            nombre: this.filters.nombre?.trim() || undefined,
            materia: this.filters.materia?.trim() || undefined,
            nivel_educativo: this.filters.nivel_educativo?.trim() || undefined,
            page: nextPage,
            limit: this.limit
          });
        } else {
          response = await teacherService.list({ page: nextPage, limit: this.limit });
        }
        let profesores = [];
        let total = this.total;
        if (Array.isArray(response)) {
          profesores = response;
          total = this.items.length + response.length;
        } else if (response && typeof response === 'object') {
          profesores = response.profesores || response.items || response.data || [];
          total = response.total !== undefined ? response.total : this.items.length + profesores.length;
        }
        this.items = [...this.items, ...profesores];
        this.total = total;
        this.page = nextPage;
        this.totalPages = Math.max(1, Math.ceil(this.total / this.limit));
        this.hasMore = this.items.length < this.total;
      } catch (err) {
        this.moreError = err.message || 'Error al cargar más profesores';
      } finally {
        this.loadingMore = false;
      }
    },

    async refreshTeachers() {
      if (this.refreshing) return;
      this.refreshing = true;
      this.moreError = null;
      const backup = { items: [...this.items], total: this.total, page: this.page, hasMore: this.hasMore };
      try {
        // It.26: el pull-to-refresh mantiene texto/filtros (fetchTeachers ya los usa)
        await this.fetchTeachers(1);
        if (this.error) {
          this.items = backup.items;
          this.total = backup.total;
          this.page = backup.page;
          this.hasMore = backup.hasMore;
          throw new Error(this.error);
        }
      } finally {
        this.refreshing = false;
      }
    },

    resetTeachers() {
      this.items = [];
      this.total = 0;
      this.page = 1;
      this.limit = 6;
      this.totalPages = 1;
      this.hasMore = true;
      this.loading = false;
      this.error = null;
      this.loadingMore = false;
      this.moreError = null;
      this.refreshing = false;
      this.selectedTeacher = null;
      this.selectedTeacherId = null;
      this.detailError = null;
      this.slots = [];
      this.slotsTeacherId = null;
      this.slotsError = null;
      this.filters = { nombre: '', materia: '', nivel_educativo: '' };
    },

    async setFilters(newFilters = {}) {
      this.filters = {
        nombre: newFilters.nombre || '',
        materia: newFilters.materia || '',
        nivel_educativo: newFilters.nivel_educativo || ''
      };
      this.page = 1;
      await this.fetchTeachers(1);
    },

    async clearFilters() {
      this.filters = {
        nombre: '',
        materia: '',
        nivel_educativo: ''
      };
      this.page = 1;
      await this.fetchTeachers(1);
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
      this.slots = [];
      this.slotsTeacherId = null;
      this.slotsError = null;
    },

    async fetchTeacherSlots(id) {
      if (!id) return [];
      this.slotsTeacherId = id;
      this.slotsLoading = true;
      this.slotsError = null;
      try {
        const slots = await teacherService.getSlots(id);
        this.slots = Array.isArray(slots) ? slots : [];
        return this.slots;
      } catch (err) {
        this.slotsError = err.message || 'Error al cargar las franjas horarias';
        this.slots = [];
        return [];
      } finally {
        this.slotsLoading = false;
      }
    },

    removeSlot(slotId) {
      if (!slotId) return;
      this.slots = this.slots.filter((s) => String(s.id) !== String(slotId));
    },

    async createTeacher(teacherData) {
      this.saving = true;

      try {
        const response = await teacherService.create(teacherData);
        const created = response.profesor || response;

        if (this.hasActiveFilters()) {
          // It.26: con búsqueda activa, recargar filtrado para que el resultado sea correcto
          await this.fetchTeachers(1);
        } else {
          this.items = [created, ...this.items];
          this.total += 1;
          this.totalPages = Math.max(1, Math.ceil(this.total / this.limit));
        }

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

      try {
        const response = await teacherService.update(id, teacherData);
        const updated = response.profesor || response;

        if (this.selectedTeacher && (this.selectedTeacher.id === id || this.selectedTeacher._id === id)) {
          this.selectedTeacher = { ...this.selectedTeacher, ...updated };
        }

        if (this.hasActiveFilters()) {
          // It.26: recargar filtrado (el editado puede dejar/entrar en el resultado)
          await this.fetchTeachers(1);
        } else {
          this.items = this.items.map((item) => {
            if (item.id === id || item._id === id) {
              return { ...item, ...updated };
            }
            return item;
          });
        }

        this.feedbackMessage = 'Profesor actualizado correctamente';
        return updated;
      } catch (err) {
        this.saveError = err.message || 'Error al actualizar el profesor';
        throw err;
      } finally {
        this.saving = false;
      }
    },

    async deleteTeacher(id) {
      this.saving = true;

      try {
        await teacherService.remove(id);

        if (this.selectedTeacher && (String(this.selectedTeacher.id) === String(id) || String(this.selectedTeacher._id) === String(id))) {
          this.selectedTeacher = null;
          this.selectedTeacherId = null;
        }

        if (this.hasActiveFilters()) {
          // It.26: con búsqueda activa, recargar la pág. 1 filtrada
          await this.fetchTeachers(1);
        } else {
          // Borrado local para no perder la posición del scroll infinito (it.23/25)
          this.items = this.items.filter(
            (item) => String(item.id) !== String(id) && String(item._id) !== String(id)
          );
          this.total = Math.max(0, this.total - 1);
          this.totalPages = Math.max(1, Math.ceil(this.total / this.limit));
          this.hasMore = this.items.length < this.total;

          // Si quedan profesores en el servidor pero no hay ninguno cargado, recargar la primera página
          if (this.items.length === 0 && this.total > 0) {
            await this.fetchTeachers(1);
          }
        }

        this.feedbackMessage = 'Profesor eliminado correctamente';
      } catch (err) {
        this.saveError = err.message || 'Error al eliminar el profesor';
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
