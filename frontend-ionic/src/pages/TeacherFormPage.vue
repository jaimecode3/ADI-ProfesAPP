<template>
  <ion-page>
    <ion-header :translucent="true">
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-back-button default-href="/tabs/teachers" text="Atrás" />
        </ion-buttons>
        <ion-title>{{ mode === 'edit' ? 'Editar profesor' : 'Nuevo profesor' }}</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content :fullscreen="true" class="ion-padding">
      <div
        v-if="mode === 'edit' && (teachersStore.detailLoading || teachersStore.slotsLoading)"
        class="ion-text-center"
        data-testid="form-loading"
      >
        <ion-spinner />
        <p>Cargando profesor...</p>
      </div>

      <div v-else-if="mode === 'edit' && loadError" class="ion-text-center" data-testid="form-error">
        <p>No se pudo cargar el profesor: {{ loadError }}</p>
        <ion-button @click="loadTeacher" data-testid="btn-form-retry">Reintentar</ion-button>
      </div>

      <TeacherForm
        v-else
        ref="form"
        :teacher="editingTeacher"
        :saving="teachersStore.saving"
        :submit-label="mode === 'edit' ? 'Guardar cambios' : 'Crear profesor'"
        @save="onSave"
      />
    </ion-content>
  </ion-page>
</template>

<script lang="js">
import { App as CapacitorApp } from '@capacitor/app';
import {
  IonBackButton,
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonPage,
  IonSpinner,
  IonTitle,
  IonToolbar,
  alertController,
  toastController,
} from '@ionic/vue';
import TeacherForm from '@/components/TeacherForm.vue';
import { useSessionStore } from '@/stores/session';
import { useReservasStore } from '@/stores/reservas';
import { useTeachersStore } from '@/stores/teachers';

export default {
  name: 'TeacherFormPage',
  components: {
    IonBackButton,
    IonButton,
    IonButtons,
    IonContent,
    IonHeader,
    IonPage,
    IonSpinner,
    IonTitle,
    IonToolbar,
    TeacherForm,
  },
  props: {
    mode: { type: String, default: 'create' },
  },
  data() {
    return { loadedId: null, loadError: null, backListener: null, backRegistering: false };
  },
  computed: {
    teachersStore() {
      return useTeachersStore();
    },
    teacherId() {
      return this.$route.params.id;
    },
    editingTeacher() {
      if (this.mode !== 'edit' || !this.teachersStore.selectedTeacher)
        return this.mode === 'edit' ? this.teachersStore.selectedTeacher : null;
      // El detalle no trae horarios: se adjuntan los ya cargados en el store
      // para que el formulario los muestre como filas editables.
      return { ...this.teachersStore.selectedTeacher, horarios: this.teachersStore.slots };
    },
  },
  mounted() {
    if (this.mode === 'edit') this.loadTeacher();
  },
  ionViewDidEnter() {
    this.registerBackButton();
  },
  ionViewWillLeave() {
    this.unregisterBackButton();
  },
  beforeUnmount() {
    this.unregisterBackButton();
  },
  async beforeRouteLeave(_to, _from, next) {
    if (await this.confirmDiscardIfDirty()) next();
    else next(false);
  },
  methods: {
    async loadTeacher() {
      if (this.loadedId && String(this.loadedId) === String(this.teacherId)) return;
      this.loadError = null;
      this.loadedId = null;
      await this.teachersStore.fetchTeacherById(this.teacherId);
      await this.teachersStore.fetchTeacherSlots(this.teacherId);
      if (this.teachersStore.detailError) {
        this.loadError = this.teachersStore.detailError;
      } else {
        this.loadedId = this.teacherId;
      }
    },
    isDirty() {
      return Boolean(this.$refs.form && this.$refs.form.isDirty());
    },
    async confirmDiscardIfDirty() {
      if (!this.isDirty()) return true;
      const alert = await alertController.create({
        header: 'Descartar cambios',
        message: 'Tienes cambios sin guardar. ¿Quieres salir y perderlos?',
        buttons: [
          { text: 'Seguir editando', role: 'cancel' },
          { text: 'Salir sin guardar', role: 'confirm' },
        ],
      });
      await alert.present();
      const { role } = await alert.onDidDismiss();
      return role === 'confirm';
    },
    registerBackButton() {
      if (this.backListener || this.backRegistering) return;
      this.backRegistering = true;
      CapacitorApp.addListener('backButton', async () => {
        this.$router.back();
      })
        .then((h) => {
          this.backListener = h;
          this.backRegistering = false;
        })
        .catch(() => {
          this.backRegistering = false;
        });
    },
    unregisterBackButton() {
      if (this.backListener && this.backListener.remove) {
        this.backListener.remove().catch(() => {});
        this.backListener = null;
      }
    },
    async showToast(message, color = 'danger') {
      const toast = await toastController.create({ message, duration: 2500, color, position: 'bottom' });
      await toast.present();
    },
    async handleUnauthorized() {
      const sessionStore = useSessionStore();
      const msg = sessionStore.sessionExpiredMessage || 'Tu sesión ha caducado. Inicia sesión de nuevo.';
      sessionStore.clearExpiredMessage();
      useReservasStore().resetReservas();
      await this.showToast(msg, 'warning');
      this.$router.replace('/tabs/teachers');
    },
    async onSave(payload) {
      const store = this.teachersStore;
      try {
        if (this.mode === 'edit') {
          await store.updateTeacher(this.teacherId, payload);
          await this.showToast(store.feedbackMessage || 'Profesor actualizado correctamente', 'success');
          store.clearFeedback();
          if (this.$refs.form) this.$refs.form.markClean();
          this.$router.replace(`/tabs/teachers/${this.teacherId}`);
        } else {
          await store.createTeacher(payload);
          await this.showToast(store.feedbackMessage || 'Profesor creado correctamente', 'success');
          store.clearFeedback();
          if (this.$refs.form) this.$refs.form.markClean();
          this.$router.replace('/tabs/teachers');
        }
      } catch (err) {
        if (err && err.status === 401) {
          await this.handleUnauthorized();
        } else {
          await this.showToast((err && err.message) || 'No se pudo guardar el profesor');
        }
      }
    },
  },
};
</script>
