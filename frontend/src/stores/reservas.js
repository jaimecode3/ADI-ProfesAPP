import { defineStore } from 'pinia';
import reservaService from '@/services/reservaService';
import teacherService from '@/services/teacherService';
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
  const ini = slot.fecha_hora_inicio ? new Date(slot.fecha_hora_inicio).toLocaleString() : '';
  const fin = slot.fecha_hora_fin ? new Date(slot.fecha_hora_fin).toLocaleString() : '';
  if (ini && fin) return `${ini} - ${fin}`;
  return ini || fin || null;
}

export const useReservasStore = defineStore('reservas', {
  state: () => ({
    items: [],
    loading: false,
    error: null,
    saving: false,
    saveError: null
  }),

  actions: {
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
        this.items = reservas.map((r) => {
          const slot = (slotsByTeacher[String(r.id_profesor)] || []).find((s) => String(s.id) === String(r.id_disponibilidad));
          return {
            ...r,
            profesor_nombre: teacherName(teachersStore, r.id_profesor),
            fecha: slotLabel(slot) || String(r.id_disponibilidad)
          };
        });
        return this.items;
      } catch (err) {
        this.error = friendlyError(err, 'Error al cargar tus reservas');
        this.items = [];
        throw err;
      } finally {
        this.loading = false;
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
          fecha: slotLabel(slot) || slotLabel({ fecha_hora_inicio: created.fecha_hora_inicio }) || String(created.id_disponibilidad || id_disponibilidad)
        };
        this.items = [enriched, ...this.items];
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
        const removed = await reservaService.cancel(id);
        this.items = this.items.filter((r) => String(r.id) !== String(id));
        // La franja vuelve a estar disponible: refrescar slots del profesor si está en detalle
        try {
          const teachersStore = useTeachersStore();
          const teacherId = removed?.id_profesor;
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
