<template>
  <div class="reserva-form" data-testid="reserva-form">
    <h3>Reservar clase</h3>
    <el-form @submit.prevent="submitReserva">
      <el-form-item label="Franja horaria" :error="fieldError">
        <el-select
          v-model="selectedSlotId"
          placeholder="Selecciona una franja"
          data-testid="reserva-slot-select"
          style="width: 100%"
        >
          <el-option
            v-for="slot in availableSlots"
            :key="slot.id"
            :label="formatSlotLabel(slot)"
            :value="slot.id"
          />
        </el-select>
      </el-form-item>
      <span v-if="fieldError" class="field-error" data-testid="reserva-field-error">{{ fieldError }}</span>
      <span v-if="reservasStore.saveError" class="save-error" data-testid="reserva-save-error">{{ reservasStore.saveError }}</span>
      <div class="form-actions">
        <el-button @click="$emit('cancel')">Volver</el-button>
        <el-button
          type="primary"
          :loading="reservasStore.saving"
          :disabled="reservasStore.saving"
          data-testid="reserva-submit"
          @click="submitReserva"
        >
          {{ reservasStore.saving ? 'Guardando...' : 'Reservar' }}
        </el-button>
      </div>
    </el-form>
  </div>
</template>

<script>
import { useReservasStore } from '@/stores/reservas';

export default {
  name: 'ReservaForm',
  props: {
    teacherId: { type: [String, Number], required: true },
    slots: { type: Array, default: () => [] }
  },
  emits: ['reserva-success', 'reserva-error', 'cancel'],
  setup() {
    const reservasStore = useReservasStore();
    return { reservasStore };
  },
  data() {
    return { selectedSlotId: '', fieldError: '' };
  },
  computed: {
    availableSlots() {
      return (this.slots || []).filter((s) => s.disponible !== false);
    }
  },
  methods: {
    formatSlotLabel(slot) {
      if (!slot) return '';
      const fmt = (v) => (v ? new Date(v).toLocaleString() : '');
      return `${fmt(slot.fecha_hora_inicio)} - ${fmt(slot.fecha_hora_fin)}`;
    },
    validate() {
      if (!this.selectedSlotId) {
        this.fieldError = 'La franja es obligatoria';
        return false;
      }
      this.fieldError = '';
      return true;
    },
    async submitReserva() {
      this.reservasStore.saveError = null;
      if (!this.validate()) return null;
      try {
        const created = await this.reservasStore.createReserva({
          id_profesor: this.teacherId,
          id_disponibilidad: this.selectedSlotId
        });
        this.selectedSlotId = '';
        this.$emit('reserva-success', created);
        return created;
      } catch (err) {
        this.$emit('reserva-error', err);
        return null;
      }
    }
  }
};
</script>

<style scoped>
.reserva-form { margin-top: 16px; }
.field-error, .save-error { color: #f56c6c; font-size: 0.85rem; display: block; margin: 4px 0; }
.form-actions { display: flex; gap: 8px; justify-content: flex-end; margin-top: 12px; }
</style>
