<template>
  <ion-page>
    <ion-header :translucent="true">
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-back-button default-href="/teachers" text="Atrás" />
        </ion-buttons>
        <ion-title>Detalle del profesor</ion-title>
        <ion-buttons slot="end">
          <ion-button v-if="canModify" :disabled="deleting" @click="goEdit" data-testid="btn-edit-teacher">Editar</ion-button>
          <ion-button v-if="canModify" :disabled="deleting" color="danger" @click="confirmDelete" data-testid="btn-delete-teacher">Borrar</ion-button>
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
          <p><strong>Nivel:</strong> {{ teachersStore.selectedTeacher.nivel_educativo || teachersStore.selectedTeacher.nivel_educativo_imparte || 'No especificado' }}</p>
          <p><strong>Materias:</strong> {{ formatSubjects(teachersStore.selectedTeacher) }}</p>
          <p><strong>Biografía:</strong> {{ teachersStore.selectedTeacher.biografia || teachersStore.selectedTeacher.descripcion || 'Sin descripción disponible.' }}</p>
        </ion-card-content>
      </ion-card>
    </ion-content>
  </ion-page>
</template>

<script>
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
  IonPage,
  IonSpinner,
  IonTitle,
  IonToolbar,
  alertController,
  toastController
} from '@ionic/vue';
import { useSessionStore } from '@/stores/session';
import { useTeachersStore } from '@/stores/teachers';

export default {
  name: 'TeacherDetailPage',
  components: {
    IonBackButton, IonButton, IonButtons, IonCard, IonCardContent, IonCardHeader,
    IonCardSubtitle, IonCardTitle, IonContent, IonHeader, IonPage, IonSpinner,
    IonTitle, IonToolbar
  },
  data() {
    return { deleting: false };
  },
  computed: {
    teachersStore() {
      return useTeachersStore();
    },
    teacherId() {
      return this.$route.params.id;
    },
    canModify() {
      const t = this.teachersStore.selectedTeacher;
      const sessionStore = useSessionStore();
      if (!t || !sessionStore.isAuthenticated) return false;
      if (!t.id_usuario) return true;
      const uid = sessionStore.user && sessionStore.user.id;
      return Boolean(uid) && String(t.id_usuario) === String(uid);
    }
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
      }
    },
    retry() {
      this.load();
    },
    goEdit() {
      this.$router.push(`/teachers/${this.teacherId}/edit`);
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
      await this.showToast(msg, 'warning');
      this.$router.replace('/login');
    },
    async confirmDelete() {
      const t = this.teachersStore.selectedTeacher;
      if (!t) return;
      const alert = await alertController.create({
        header: 'Borrar profesor',
        message: `¿Seguro que quieres borrar a ${this.formatName(t)}?`,
        buttons: [
          { text: 'Cancelar', role: 'cancel' },
          { text: 'Borrar', role: 'confirm', handler: () => this.doDelete() }
        ]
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
        this.$router.replace('/teachers');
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
    }
  }
};
</script>
