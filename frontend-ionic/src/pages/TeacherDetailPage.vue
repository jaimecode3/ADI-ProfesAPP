<template>
  <ion-page>
    <ion-header :translucent="true">
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-back-button default-href="/teachers" text="Atrás" />
        </ion-buttons>
        <ion-title>Detalle del profesor</ion-title>
        <ion-buttons slot="end">
          <ion-button v-if="canEdit" @click="goEdit" data-testid="btn-edit-teacher">Editar</ion-button>
        </ion-buttons>
      </ion-toolbar>
    </ion-header>

    <ion-content :fullscreen="true" class="ion-padding">
      <div v-if="teachersStore.detailLoading" class="ion-text-center" data-testid="detail-loading">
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
  IonToolbar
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
  computed: {
    teachersStore() {
      return useTeachersStore();
    },
    teacherId() {
      return this.$route.params.id;
    },
    canEdit() {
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
