import { defineStore } from 'pinia';
import reservaService from '@/services/reservaService';
import teacherService from '@/services/teacherService';
import { formatSlotRange } from '@/utils/formatSlot';
import { useTeachersStore } from '@/stores/teachers';

function normalizeList(res) {
  if (Array.isArray(res)) return res;
  if (res && Array.isArray(res.reservas)) return res.reservas;
  if (res && Array.isArray(res.items)) return res.items;
  if (res && Array.isArray(res.data)) return res.data;
  return [];
}

function friendlyError(err, fallback) {
  if (!err) return fallback;
  if (err.status === 0) return 'No se pudo conectar con el servidor. Verifique la conexión.';
  if (err.status === 401) return 'Tu sesión ha caducado. Inicia sesión de nuevo.';
  if (err.status === 403) return 'No tienes permiso para realizar esta acción.';
  if (err.message) return err.message;
  return fallback;
}

function teacherName(teachersStore, id_profesor) {
  const found =
    teachersStore.items?.find((t) => String(t.id) === String(id_profesor) || String(t._id) === String(id_profesor)) ||
    (teachersStore.selectedTeacher && String(teachersStore.selectedTeacher.id || teachersStore.selectedTeacher._id) === String(id_profesor)
      ? teachersStore.selectedTeacher
      : null);
  if (!found) return `Profesor ${id_profesor}`;
  return [found.nombre, found.apellidos || found.apellido].filter(Boolean).join(' ') || found.nombre || `Profesor ${id_profesor}`;
}

function slotLabel(slot) {
  if (!slot) return null;
  return formatSlotRange(slot) || null;
}

export const useReservasStore = defineStore('reservas', {
  state: () => ({
    items: [],
    loading: false,
    error: null,
    saving: false,
    saveError: null,
    // It.27: paginación en cliente (el backend devuelve todas las reservas)
    page: 1,
    limit: 6,
    hasMore: false,
    refreshing: false
  }),

  getters: {
    visibleItems: (state) => state.items.slice(0, state.page * state.limit)
  },

  actions: {
    updatePagination() {
      this.hasMore = this.page * this.limit < this.items.length;
    },

    fetchNextReservasPage() {
      if (this.loading || this.refreshing || !this.hasMore) return;
      this.page += 1;
      this.updatePagination();
    },

    resetReservas() {
      this.items = [];
      this.loading = false;
      this.error = null;
      this.saving = false;
      this.saveError = null;
      this.refreshing = false;
      this.page = 1;
      this.hasMore = false;
    },
    async fetchMyReservas() {
      this.loading = true;
      this.error = null;
      try {
        const raw = await reservaService.list();
        const reservas = normalizeList(raw);
        const teachersStore = useTeachersStore();
        if (!teachersStore.items.length) {
          try {
            await teachersStore.fetchTeachers(1);
          } catch {
            // Seguir aunque falle el listado: se usan IDs como fallback
          }
        }
        const ids = [...new Set(reservas.map((r) => String(r.id_profesor)))];
        const slotsByTeacher = {};
        await Promise.all(
          ids.map(async (id) => {
            if (teachersStore.slotsTeacherId === id && teachersStore.slots.length) {
              slotsByTeacher[id] = teachersStore.slots;
              return;
            }
            try {
              slotsByTeacher[id] = await teacherService.getSlots(id);
            } catch {
              slotsByTeacher[id] = [];
            }
          })
        );
        // It.27: nombre desde el listado cargado; si falta, pedir el detalle de ese profesor
        const namesById = {};
        await Promise.all(
          ids.map(async (id) => {
            const found =
              teachersStore.items?.find((t) => String(t.id) === String(id) || String(t._id) === String(id)) ||
              (teachersStore.selectedTeacher && String(teachersStore.selectedTeacher.id || teachersStore.selectedTeacher._id) === String(id)
                ? teachersStore.selectedTeacher
                : null);
            if (found) {
              namesById[id] = [found.nombre, found.apellidos || found.apellido].filter(Boolean).join(' ') || found.nombre || `Profesor ${id}`;
              return;
            }
            try {
              const res = await teacherService.get(id);
              const p = res.profesor || res;
              namesById[id] = [p.nombre, p.apellidos || p.apellido].filter(Boolean).join(' ') || `Profesor ${id}`;
            } catch {
              namesById[id] = `Profesor ${id}`;
            }
          })
        );
        this.items = reservas.map((r) => {
          const slot = (slotsByTeacher[String(r.id_profesor)] || []).find((s) => String(s.id) === String(r.id_disponibilidad));
          return {
            ...r,
            profesor_nombre: namesById[String(r.id_profesor)] || teacherName(teachersStore, r.id_profesor),
            fecha: (r.fecha_hora_inicio && formatSlotRange(r)) || slotLabel(slot) || String(r.id_disponibilidad)
          };
        });
        this.page = 1;
        this.updatePagination();
        return this.items;
      } catch (err) {
        this.error = friendlyError(err, 'Error al cargar tus reservas');
        // It.27: no vaciar lo ya cargado (el refresco conserva la lista y avisa con toast)
        throw err;
      } finally {
        this.loading = false;
      }
    },

    async refreshReservas() {
      if (this.refreshing) return;
      this.refreshing = true;
      const backup = { items: [...this.items], page: this.page, hasMore: this.hasMore };
      try {
        await this.fetchMyReservas();
      } catch (err) {
        this.items = backup.items;
        this.page = backup.page;
        this.hasMore = backup.hasMore;
        throw err;
      } finally {
        this.refreshing = false;
      }
    },

    async createReserva({ id_profesor, id_disponibilidad }) {
      this.saving = true;
      this.saveError = null;
      try {
        const created = await reservaService.create({ id_profesor, id_disponibilidad });
        const teachersStore = useTeachersStore();
        let slot = teachersStore.slots.find((s) => String(s.id) === String(id_disponibilidad));
        if (!slot) {
          try {
            const slots = await teacherService.getSlots(id_profesor);
            slot = slots.find((s) => String(s.id) === String(id_disponibilidad));
          } catch {
            slot = null;
          }
        }
        const enriched = {
          ...created,
          profesor_nombre: teacherName(teachersStore, created.id_profesor || id_profesor),
          fecha: (created.fecha_hora_inicio && formatSlotRange(created)) || slotLabel(slot) || slotLabel({ fecha_hora_inicio: created.fecha_hora_inicio }) || String(created.id_disponibilidad || id_disponibilidad)
        };
        this.items = [enriched, ...this.items];
        this.updatePagination();
        teachersStore.removeSlot(id_disponibilidad);
        return enriched;
      } catch (err) {
        this.saveError = friendlyError(err, 'No se pudo crear la reserva');
        throw { ...err, message: this.saveError };
      } finally {
        this.saving = false;
      }
    },

    async cancelReserva(id) {
      this.saving = true;
      this.saveError = null;
      try {
        const previous = this.items.find((r) => String(r.id) === String(id));
        const removed = await reservaService.cancel(id);
        this.items = this.items.filter((r) => String(r.id) !== String(id));
        const maxPage = Math.max(1, Math.ceil(this.items.length / this.limit));
        if (this.page > maxPage) this.page = maxPage;
        this.updatePagination();
        // La franja vuelve a estar disponible: refrescar slots del profesor si está en detalle
        try {
          const teachersStore = useTeachersStore();
          const teacherId = removed?.id_profesor || previous?.id_profesor;
          if (teacherId && teachersStore.slotsTeacherId === String(teacherId)) {
            await teachersStore.fetchTeacherSlots(teacherId);
          }
        } catch {
          // No bloquear la cancelación si falla el refresco
        }
        return removed;
      } catch (err) {
        this.saveError = friendlyError(err, 'No se pudo cancelar la reserva');
        throw { ...err, message: this.saveError };
      } finally {
        this.saving = false;
      }
    },

    clearError() {
      this.error = null;
      this.saveError = null;
    }
  }
});
