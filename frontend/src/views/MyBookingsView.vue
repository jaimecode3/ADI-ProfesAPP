<template>
  <div class="my-bookings-view">
    <el-card class="box-card">
      <template #header>
        <div class="card-header">
          <h2>Mis Reservas</h2>
        </div>
      </template>

      <el-alert
        v-if="feedback"
        :title="feedback"
        type="success"
        show-icon
        closable
        style="margin-bottom: 1rem"
        @close="feedback = ''"
      />

      <el-empty
        v-if="!bookings.length"
        description="No tienes reservas realizadas actualmente."
      >
        <router-link to="/">
          <el-button type="primary">Explorar profesores</el-button>
        </router-link>
      </el-empty>

      <el-table v-else :data="bookings" stripe style="width: 100%">
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="profesor_nombre" label="Profesor" />
        <el-table-column prop="fecha" label="Fecha y Hora" />
        <el-table-column prop="estado" label="Estado" width="120" />
        <el-table-column label="Acciones" width="120">
          <template #default="scope">
            <el-button
              type="danger"
              size="small"
              @click="cancelBooking(scope.row)"
            >
              Cancelar
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-dialog
      v-model="cancelDialogVisible"
      title="Confirmar cancelación"
      width="400px"
    >
      <span>¿Estás seguro de que deseas cancelar esta reserva?</span>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="cancelDialogVisible = false">Cerrar</el-button>
          <el-button type="danger" @click="confirmCancelBooking">Confirmar</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script>
import { ElMessage } from 'element-plus';

export default {
  name: 'MyBookingsView',
  data() {
    return {
      bookings: [],
      feedback: '',
      cancelDialogVisible: false,
      selectedBooking: null
    };
  },
  methods: {
    cancelBooking(booking) {
      this.selectedBooking = booking;
      this.cancelDialogVisible = true;
    },
    confirmCancelBooking() {
      this.cancelDialogVisible = false;
      if (this.selectedBooking) {
        this.bookings = this.bookings.filter(b => b.id !== this.selectedBooking.id);
        if (typeof document !== 'undefined') {
          ElMessage.success('Reserva cancelada correctamente');
        }
        this.selectedBooking = null;
      }
    }
  }
};
</script>

<style scoped>
.my-bookings-view {
  max-width: 900px;
  margin: 1.5rem auto;
}
</style>
