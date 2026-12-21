<template>
  <ion-page>
    <ion-header :translucent="true">
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-back-button :default-href="defaultHref" text="Atrás" />
        </ion-buttons>
        <ion-title>Detalle del profesor</ion-title>
        <ion-buttons slot="end">
          <ion-button v-if="canModify" :disabled="deleting" @click="goEdit" data-testid="btn-edit-teacher"
            >Editar</ion-button
          >
          <ion-button
            v-if="canModify"
            :disabled="deleting"
            color="danger"
            @click="confirmDelete"
            data-testid="btn-delete-teacher"
            >Borrar</ion-button
          >
        </ion-buttons>
      </ion-toolbar>
    </ion-header>

    <ion-content :fullscreen="true" class="ion-padding">
      <div v-if="deleting" class="ion-text-center" data-testid="detail-deleting">
        <ion-spinner />
        <p>Borrando profesor...</p>
      </div>

      <div v-if="teachersStore.detailLoading && !deleting" class="ion-text-center" data-testid="detail-loading">
        <ion-spinner />
        <p>Cargando detalle...</p>
      </div>

      <div v-else-if="teachersStore.detailError" class="ion-text-center" data-testid="detail-error">
        <p>No se pudo cargar el detalle del profesor: {{ teachersStore.detailError }}</p>
        <ion-button @click="retry" data-testid="btn-detail-retry">Reintentar</ion-button>
      </div>

      <ion-card v-else-if="teachersStore.selectedTeacher" data-testid="teacher-detail-card">
        <ion-card-header>
          <ion-card-title>{{ formatName(teachersStore.selectedTeacher) }}</ion-card-title>
          <ion-card-subtitle v-if="teachersStore.selectedTeacher.precio_hora">
            {{ teachersStore.selectedTeacher.precio_hora }}€ / hora
          </ion-card-subtitle>
        </ion-card-header>
        <ion-card-content>
          <p>
            <strong>Nivel:</strong>
            {{
              teachersStore.selectedTeacher.nivel_educativo ||
              teachersStore.selectedTeacher.nivel_educativo_imparte ||
              'No especificado'
            }}
          </p>
          <p><strong>Materias:</strong> {{ formatSubjects(teachersStore.selectedTeacher) }}</p>
          <p>
            <strong>Biografía:</strong>
            {{
              teachersStore.selectedTeacher.biografia ||
              teachersStore.selectedTeacher.descripcion ||
              'Sin descripción disponible.'
            }}
          </p>
        </ion-card-content>
      </ion-card>

      <div v-if="teachersStore.selectedTeacher" class="ion-margin-top" data-testid="teacher-slots">
        <h2>Horas disponibles</h2>

        <div v-if="teachersStore.slotsLoading" class="ion-text-center" data-testid="slots-loading">
          <ion-spinner />
          <p>Cargando horas...</p>
        </div>

        <div v-else-if="teachersStore.slotsError" class="ion-text-center" data-testid="slots-error">
          <p>No se pudieron cargar las horas: {{ teachersStore.slotsError }}</p>
          <ion-button @click="retrySlots" data-testid="btn-slots-retry">Reintentar</ion-button>
        </div>

        <p v-else-if="availableSlots.length === 0" data-testid="slots-empty">Sin horas disponibles.</p>

        <ion-list v-else>
          <ion-item
            v-for="slot in availableSlots"
            :key="slot.id"
            button
            :disabled="reservingId === slot.id"
            data-testid="slot-item"
            @click="onSlotClick(slot)"
          >
            <ion-label>{{ formatSlot(slot) }}</ion-label>
            <ion-spinner v-if="reservingId === slot.id" slot="end" name="lines-small" data-testid="slot-reserving" />
          </ion-item>
        </ion-list>
      </div>
    </ion-content>
  </ion-page>
</template>

<script lang="js">
import {
  IonBackButton,
  IonButton,
  IonButtons,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardSubtitle,
  IonCardTitle,
  IonContent,
  IonHeader,
  IonItem,
  IonLabel,
  IonList,
  IonPage,
  IonSpinner,
  IonTitle,
  IonToolbar,
  alertController,
  toastController,
} from '@ionic/vue';
import { useReservasStore } from '@/stores/reservas';
import { useSessionStore } from '@/stores/session';
import { useTeachersStore } from '@/stores/teachers';
import { formatSlotRange } from '@/utils/formatSlot';

export default {
  name: 'TeacherDetailPage',
  components: {
    IonBackButton,
    IonButton,
    IonButtons,
    IonCard,
    IonCardContent,
    IonCardHeader,
    IonCardSubtitle,
    IonCardTitle,
    IonContent,
    IonHeader,
    IonItem,
    IonLabel,
    IonList,
    IonPage,
    IonSpinner,
    IonTitle,
    IonToolbar,
  },
  data() {
    return { deleting: false, reservingId: null };
  },
  computed: {
    teachersStore() {
      return useTeachersStore();
    },
    teacherId() {
      return this.$route.params.id;
    },
    defaultHref() {
      return this.$route.path.startsWith('/tabs/reservas') ? '/tabs/reservas' : '/tabs/teachers';
    },
    availableSlots() {
      return this.teachersStore.slots.filter((s) => s.disponible !== false);
    },
    canModify() {
      const t = this.teachersStore.selectedTeacher;
      const sessionStore = useSessionStore();
      if (!t || !sessionStore.isAuthenticated) return false;
      if (!t.id_usuario) return true;
      const uid = sessionStore.user && sessionStore.user.id;
      return Boolean(uid) && String(t.id_usuario) === String(uid);
    },
  },
  mounted() {
    this.load();
  },
  ionViewWillEnter() {
    this.load();
  },
  methods: {
    load() {
      if (this.teacherId) {
        this.teachersStore.fetchTeacherById(this.teacherId);
        this.teachersStore.fetchTeacherSlots(this.teacherId);
      }
    },
    retry() {
      this.load();
    },
    retrySlots() {
      this.teachersStore.fetchTeacherSlots(this.teacherId);
    },
    formatSlot(slot) {
      return formatSlotRange(slot) || String(slot.id);
    },
    async onSlotClick(slot) {
      if (this.reservingId) return;
      if (!useSessionStore().isAuthenticated) {
        this.$router.push({ path: '/login', query: { redirect: this.$route.fullPath } });
        return;
      }
      const teacher = this.teachersStore.selectedTeacher;
      const alert = await alertController.create({
        header: 'Confirmar reserva',
        message: `${this.formatName(teacher)} — ${this.formatSlot(slot)}. ¿Quieres reservar esta hora?`,
        buttons: [
          { text: 'Cancelar', role: 'cancel' },
          { text: 'Reservar', role: 'confirm', handler: () => this.doReserve(slot) },
        ],
      });
      await alert.present();
    },
    async doReserve(slot) {
      if (this.reservingId) return;
      this.reservingId = slot.id;
      try {
        await useReservasStore().createReserva({ id_profesor: this.teacherId, id_disponibilidad: slot.id });
        await this.showToast('Reserva creada correctamente', 'success');
      } catch (err) {
        if (err && err.status === 401) {
          await this.handleUnauthorized();
        } else {
          await this.showToast(useReservasStore().saveError || (err && err.message) || 'No se pudo reservar la hora');
        }
      } finally {
        this.reservingId = null;
      }
    },
    goEdit() {
      this.$router.push(`/tabs/teachers/${this.teacherId}/edit`);
    },
    async showToast(message, color = 'danger') {
      const toast = await toastController.create({ message, duration: 2500, color, position: 'bottom' });
      await toast.present();
    },
    async handleUnauthorized() {
      const sessionStore = useSessionStore();
      const msg = sessionStore.sessionExpiredMessage || 'Tu sesión ha caducado. Inicia sesión de nuevo.';
      sessionStore.clearExpiredMessage();
      this.teachersStore.resetTeachers();
      useReservasStore().resetReservas();
      await this.showToast(msg, 'warning');
      this.$router.replace({ path: '/login', query: { redirect: this.$route.fullPath } });
    },
    async confirmDelete() {
      const t = this.teachersStore.selectedTeacher;
      if (!t) return;
      const alert = await alertController.create({
        header: 'Borrar profesor',
        message: `¿Seguro que quieres borrar a ${this.formatName(t)}?`,
        buttons: [
          { text: 'Cancelar', role: 'cancel' },
          { text: 'Borrar', role: 'confirm', handler: () => this.doDelete() },
        ],
      });
      await alert.present();
    },
    async doDelete() {
      if (this.deleting) return;
      this.deleting = true;
      try {
        await this.teachersStore.deleteTeacher(this.teacherId);
        await this.showToast(this.teachersStore.feedbackMessage || 'Profesor eliminado correctamente', 'success');
        this.teachersStore.clearFeedback();
        this.$router.replace(this.defaultHref);
      } catch (err) {
        if (err && err.status === 401) {
          await this.handleUnauthorized();
        } else {
          await this.showToast((err && err.message) || 'No se pudo borrar el profesor');
        }
      } finally {
        this.deleting = false;
      }
    },
    formatName(teacher) {
      return [teacher.nombre, teacher.apellido].filter(Boolean).join(' ');
    },
    formatSubjects(teacher) {
      const areas = teacher.areas_ensenanza;
      if (Array.isArray(areas) && areas.length > 0) return areas.join(', ');
      if (typeof areas === 'string' && areas) return areas;
      return teacher.tematica_imparte || 'No especificadas';
    },
  },
};
</script>
