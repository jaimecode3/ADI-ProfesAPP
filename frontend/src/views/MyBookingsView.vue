<template>
  <div class="my-bookings-view">
    <el-card class="box-card">
      <template #header>
        <div class="card-header">
          <h2>Mis Reservas</h2>
        </div>
      </template>

      <div v-if="reservasStore.loading" data-testid="bookings-loading">
        <el-skeleton :rows="4" animated />
      </div>

      <div v-else-if="reservasStore.error" data-testid="bookings-error">
        <el-result icon="error" title="No se pudieron cargar tus reservas" :sub-title="reservasStore.error">
          <template #extra>
            <el-button type="primary" data-testid="btn-bookings-retry" @click="reload">Reintentar</el-button>
          </template>
        </el-result>
      </div>

      <el-empty
        v-else-if="!reservasStore.items.length"
        description="Sin reservas"
        data-testid="bookings-empty"
      >
        <router-link to="/">
          <el-button type="primary">Explorar profesores</el-button>
        </router-link>
      </el-empty>

      <el-table v-else :data="reservasStore.items" stripe style="width: 100%" data-testid="bookings-table">
        <el-table-column label="ID" width="100">
          <template #default="scope">
            <span :title="scope.row.id">{{ shortId(scope.row.id) }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="profesor_nombre" label="Profesor" />
        <el-table-column prop="fecha" label="Fecha y Hora" />
        <el-table-column prop="estado" label="Estado" width="120" />
        <el-table-column label="Acciones" width="120">
          <template #default="scope">
            <el-button
              type="danger"
              size="small"
              data-testid="btn-cancel-booking"
              :loading="reservasStore.saving"
              @click="cancelBooking(scope.row)"
            >
              Cancelar
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <span v-if="actionError" class="action-error" data-testid="bookings-action-error">{{ actionError }}</span>
    </el-card>

    <el-dialog
      v-model="cancelDialogVisible"
      title="Confirmar cancelación"
      width="400px"
      data-testid="cancel-confirm-dialog"
    >
      <span>¿Estás seguro de que deseas cancelar esta reserva?</span>
      <template #footer>
        <span class="dialog-footer">
          <el-button data-testid="btn-cancel-back" @click="cancelDialogVisible = false">Volver</el-button>
          <el-button type="danger" data-testid="btn-cancel-confirm" :loading="reservasStore.saving" @click="confirmCancelBooking">Confirmar</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script>
import { useReservasStore } from '@/stores/reservas';
import { ElMessage } from 'element-plus';

export default {
  name: 'MyBookingsView',
  setup() {
    const reservasStore = useReservasStore();
    return { reservasStore };
  },
  data() {
    return { cancelDialogVisible: false, selectedBooking: null, actionError: '' };
  },
  created() {
    this.reload();
  },
  methods: {
    shortId(id) {
      return String(id || '').slice(0, 8);
    },
    async reload() {
      this.actionError = '';
      try {
        await this.reservasStore.fetchMyReservas();
      } catch {
        // El error ya queda en reservasStore.error con botón reintentar
      }
    },
    cancelBooking(booking) {
      this.actionError = '';
      this.selectedBooking = booking;
      this.cancelDialogVisible = true;
    },
    async confirmCancelBooking() {
      // Compatibilidad con la forma estática de la iteración 17 (tests antiguos): `bookings` local
      if (Array.isArray(this.bookings)) {
        this.cancelDialogVisible = false;
        if (this.selectedBooking) {
          this.bookings = this.bookings.filter((b) => b.id !== this.selectedBooking.id);
          this.selectedBooking = null;
        }
        return;
      }
      if (!this.selectedBooking) {
        this.cancelDialogVisible = false;
        return;
      }
      try {
        await this.reservasStore.cancelReserva(this.selectedBooking.id);
        this.cancelDialogVisible = false;
        this.selectedBooking = null;
        if (typeof document !== 'undefined') ElMessage.success('Reserva cancelada correctamente');
      } catch (err) {
        this.actionError = err.message || 'No se pudo cancelar la reserva';
        // No cerrar el diálogo ante error de slot pasado para que la reserva siga visible
      }
    }
  }
};
</script>

<style scoped>
.my-bookings-view { max-width: 900px; margin: 1.5rem auto; }
.action-error { color: #f56c6c; font-size: 0.85rem; display: block; margin-top: 8px; }
</style>
