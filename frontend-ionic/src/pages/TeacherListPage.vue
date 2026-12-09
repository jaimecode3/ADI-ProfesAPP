<template>
  <ion-page>
    <ion-header :translucent="true">
      <ion-toolbar>
        <ion-title>Profesores</ion-title>
        <ion-buttons slot="end">
          <span v-if="isAuthenticated" class="user-name">{{ userName }}</span>
          <ion-button v-if="isAuthenticated" @click="confirmLogout">Salir</ion-button>
          <ion-button v-else @click="goLogin">Entrar</ion-button>
        </ion-buttons>
      </ion-toolbar>
    </ion-header>

    <ion-content :fullscreen="true" ref="content">
      <ion-refresher slot="fixed" @ionRefresh="onRefresh">
        <ion-refresher-content pulling-text="Tira para actualizar" refreshing-text="Actualizando..." />
      </ion-refresher>

      <div v-if="teachersStore.loading && teachersStore.items.length === 0" class="state ion-padding ion-text-center" data-testid="list-loading">
        <ion-spinner />
        <p>Cargando profesores...</p>
      </div>

      <div v-else-if="teachersStore.error && teachersStore.items.length === 0" class="state ion-padding ion-text-center" data-testid="list-error">
        <p>No se pudo cargar el listado de profesores: {{ teachersStore.error }}</p>
        <ion-button @click="retryFirstPage" data-testid="btn-list-retry">Reintentar</ion-button>
      </div>

      <div v-else-if="teachersStore.items.length === 0" class="state ion-padding ion-text-center" data-testid="list-empty">
        <p>Sin datos: no hay profesores disponibles.</p>
      </div>

      <ion-list v-else>
        <ion-item
          v-for="teacher in teachersStore.items"
          :key="teacher.id"
          button
          :router-link="`/teachers/${teacher.id}`"
          data-testid="teacher-card"
        >
          <ion-label>
            <h2>{{ formatName(teacher) }}</h2>
            <p>{{ formatSubjects(teacher) }}</p>
          </ion-label>
        </ion-item>
      </ion-list>

      <div v-if="teachersStore.moreError && teachersStore.items.length > 0" class="ion-padding ion-text-center" data-testid="list-more-error">
        <p>No se pudieron cargar más profesores: {{ teachersStore.moreError }}</p>
        <ion-button size="small" @click="retryMore" data-testid="btn-more-retry">Reintentar</ion-button>
      </div>

      <div v-if="!teachersStore.hasMore && teachersStore.items.length > 0" class="ion-padding ion-text-center" data-testid="list-end">
        <p>No hay más profesores.</p>
      </div>

      <ion-infinite-scroll
        v-if="teachersStore.hasMore && teachersStore.items.length > 0"
        @ionInfinite="onInfinite"
        data-testid="infinite-scroll"
      >
        <ion-infinite-scroll-content loading-text="Cargando más profesores..." />
      </ion-infinite-scroll>

      <ion-fab v-if="isAuthenticated" vertical="bottom" horizontal="end" slot="fixed" data-testid="fab-add">
        <ion-fab-button @click="goCreate" data-testid="btn-add-teacher">+</ion-fab-button>
      </ion-fab>
    </ion-content>
  </ion-page>
</template>

<script>
import {
  IonButton,
  IonButtons,
  IonContent,
  IonFab,
  IonFabButton,
  IonHeader,
  IonInfiniteScroll,
  IonInfiniteScrollContent,
  IonItem,
  IonLabel,
  IonList,
  IonPage,
  IonRefresher,
  IonRefresherContent,
  IonSpinner,
  IonTitle,
  IonToolbar,
  alertController,
  toastController
} from '@ionic/vue';
import authService from '@/services/authService';
import { useSessionStore } from '@/stores/session';
import { useTeachersStore } from '@/stores/teachers';

export default {
  name: 'TeacherListPage',
  components: {
    IonButton, IonButtons, IonContent, IonFab, IonFabButton, IonHeader, IonInfiniteScroll, IonInfiniteScrollContent,
    IonItem, IonLabel, IonList, IonPage, IonRefresher, IonRefresherContent, IonSpinner,
    IonTitle, IonToolbar
  },
  computed: {
    teachersStore() {
      return useTeachersStore();
    },
    isAuthenticated() {
      return useSessionStore().isAuthenticated;
    },
    userName() {
      const sessionStore = useSessionStore();
      return (sessionStore.user && sessionStore.user.nombre) || '';
    }
  },
  async mounted() {
    if (this.teachersStore.items.length === 0 && !this.teachersStore.loading) {
      await this.teachersStore.fetchTeachers(1);
      await this.ensureFilled();
    }
  },
  async ionViewWillEnter() {
    await this.ensureFilled();
  },
  methods: {
    formatName(teacher) {
      return [teacher.nombre, teacher.apellido].filter(Boolean).join(' ');
    },
    formatSubjects(teacher) {
      const areas = teacher.areas_ensenanza;
      if (Array.isArray(areas) && areas.length > 0) return areas.join(', ');
      if (typeof areas === 'string' && areas) return areas;
      return teacher.tematica_imparte || 'Sin materias';
    },
    async onInfinite(event) {
      await this.teachersStore.fetchNextPage();
      event.target.complete();
      if (!this.teachersStore.hasMore) {
        event.target.disabled = true;
      }
      await this.ensureFilled();
    },
    async ensureFilled() {
      let guard = 0;
      while (guard++ < 6) {
        const store = this.teachersStore;
        if (!store.hasMore || store.loading || store.loadingMore || store.refreshing) return;
        let scrollEl = null;
        try {
          scrollEl = await this.$refs.content.$el.getScrollElement();
        } catch {
          return;
        }
        if (scrollEl.scrollHeight > scrollEl.clientHeight + 80) return;
        await store.fetchNextPage();
        await this.$nextTick();
      }
    },
    async onRefresh(event) {
      try {
        await this.teachersStore.refreshTeachers();
        await this.ensureFilled();
      } catch (err) {
        const toast = await toastController.create({
          message: (err && err.message) || 'No se pudo actualizar el listado',
          duration: 2500,
          color: 'danger',
          position: 'bottom'
        });
        await toast.present();
      } finally {
        event.target.complete();
      }
    },
    retryFirstPage() {
      this.teachersStore.fetchTeachers(1);
    },
    retryMore() {
      this.teachersStore.fetchNextPage();
    },
    goLogin() {
      this.$router.push('/login');
    },
    goCreate() {
      this.$router.push('/teachers/new');
    },
    async confirmLogout() {
      const alert = await alertController.create({
        header: 'Cerrar sesión',
        message: '¿Seguro que quieres cerrar la sesión?',
        buttons: [
          { text: 'Cancelar', role: 'cancel' },
          { text: 'Salir', handler: () => this.doLogout() }
        ]
      });
      await alert.present();
    },
    doLogout() {
      authService.logout();
      this.teachersStore.resetTeachers();
      this.$router.replace('/login');
    }
  }
};
</script>

<style scoped>
.user-name {
  margin-right: 8px;
  font-size: 14px;
}
.state {
  margin-top: 32px;
}
ion-item h2 {
  font-size: 1.2rem;
  font-weight: 600;
}
</style>
