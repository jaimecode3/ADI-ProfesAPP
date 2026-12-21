<template>
  <ion-page>
    <ion-header :translucent="true">
      <ion-toolbar>
        <ion-title>Mis reservas</ion-title>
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

      <div
        v-if="reservasStore.loading && reservasStore.items.length === 0"
        class="state ion-padding ion-text-center"
        data-testid="reservas-loading"
      >
        <ion-spinner />
        <p>Cargando tus reservas...</p>
      </div>

      <div
        v-else-if="reservasStore.error && reservasStore.items.length === 0"
        class="state ion-padding ion-text-center"
        data-testid="reservas-error"
      >
        <p>Hemos tenido un problema al cargar tus reservas: {{ reservasStore.error }}</p>
        <ion-button @click="retry" data-testid="btn-reservas-retry">Reintentar</ion-button>
      </div>

      <div
        v-else-if="reservasStore.items.length === 0"
        class="state ion-padding ion-text-center"
        data-testid="reservas-empty"
      >
        <p>Sin reservas: aún no has reservado ninguna clase.</p>
      </div>

      <ion-list v-else data-testid="reservas-list">
        <ion-item
          v-for="item in reservasStore.visibleItems"
          :key="item.id"
          button
          :router-link="`/tabs/reservas/profesor/${item.id_profesor}`"
          data-testid="reserva-item"
        >
          <ion-label>
            <h2>{{ item.profesor_nombre }}</h2>
            <p>{{ item.fecha }}</p>
          </ion-label>
          <ion-button
            slot="end"
            color="danger"
            fill="outline"
            :disabled="cancellingId === item.id"
            data-testid="btn-cancel-reserva"
            @click.stop.prevent="confirmCancel(item)"
          >
            <ion-spinner v-if="cancellingId === item.id" name="lines-small" />
            <span v-else>Cancelar</span>
          </ion-button>
        </ion-item>
      </ion-list>

      <div
        v-if="!reservasStore.hasMore && reservasStore.items.length > 0"
        class="ion-padding ion-text-center"
        data-testid="reservas-end"
      >
        <p>No hay más reservas.</p>
      </div>

      <ion-infinite-scroll
        v-if="reservasStore.hasMore && reservasStore.items.length > 0"
        @ionInfinite="onInfinite"
        data-testid="reservas-infinite-scroll"
      >
        <ion-infinite-scroll-content loading-text="Cargando más reservas..." />
      </ion-infinite-scroll>
    </ion-content>
  </ion-page>
</template>

<script lang="js">
import {
  IonButton,
  IonButtons,
  IonContent,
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
  toastController,
} from '@ionic/vue';
import authService from '@/services/authService';
import { useReservasStore } from '@/stores/reservas';
import { useSessionStore } from '@/stores/session';
import { useTeachersStore } from '@/stores/teachers';

export default {
  name: 'MyBookingsPage',
  components: {
    IonButton,
    IonButtons,
    IonContent,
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
  },
  data() {
    return { cancellingId: null };
  },
  computed: {
    reservasStore() {
      return useReservasStore();
    },
    isAuthenticated() {
      return useSessionStore().isAuthenticated;
    },
    userName() {
      const sessionStore = useSessionStore();
      return (sessionStore.user && sessionStore.user.nombre) || '';
    },
  },
  async ionViewWillEnter() {
    // Siempre refetch al entrar: si solo se carga con la lista vacía, la
    // reserva recién creada (prepend local) enmascara el resto de reservas.
    if (!this.reservasStore.loading) {
      await this.loadReservas();
    } else {
      await this.ensureFilled();
    }
  },
  methods: {
    async loadReservas() {
      try {
        await this.reservasStore.fetchMyReservas();
        await this.ensureFilled();
      } catch (err) {
        if (err && err.status === 401) await this.handleUnauthorized();
        // El resto lo pinta el estado de error del store (con Reintentar)
      }
    },
    async retry() {
      await this.loadReservas();
    },
    async onInfinite(event) {
      this.reservasStore.fetchNextReservasPage();
      event.target.complete();
      if (!this.reservasStore.hasMore) {
        event.target.disabled = true;
      }
      await this.ensureFilled();
    },
    async ensureFilled() {
      let guard = 0;
      while (guard++ < 6) {
        const store = this.reservasStore;
        if (!store.hasMore || store.loading || store.refreshing) return;
        let scrollEl;
        try {
          scrollEl = await this.$refs.content.$el.getScrollElement();
        } catch {
          return;
        }
        if (scrollEl.scrollHeight > scrollEl.clientHeight + 80) return;
        store.fetchNextReservasPage();
        await this.$nextTick();
      }
    },
    async onRefresh(event) {
      try {
        await this.reservasStore.refreshReservas();
        await this.ensureFilled();
      } catch (err) {
        if (err && err.status === 401) {
          await this.handleUnauthorized();
        } else {
          await this.showToast((err && err.message) || 'No se pudieron actualizar tus reservas');
        }
      } finally {
        event.target.complete();
      }
    },
    async confirmCancel(item) {
      if (this.cancellingId) return;
      const alert = await alertController.create({
        header: 'Cancelar reserva',
        message: `${item.profesor_nombre} — ${item.fecha}. ¿Seguro que quieres cancelarla?`,
        buttons: [
          { text: 'Cancelar', role: 'cancel' },
          { text: 'Cancelar reserva', role: 'destructive', handler: () => this.doCancel(item) },
        ],
      });
      await alert.present();
    },
    async doCancel(item) {
      if (this.cancellingId) return;
      this.cancellingId = item.id;
      try {
        await this.reservasStore.cancelReserva(item.id);
        await this.showToast('Reserva cancelada correctamente', 'success');
      } catch (err) {
        if (err && err.status === 401) {
          await this.handleUnauthorized();
        } else {
          await this.showToast(
            this.reservasStore.saveError || (err && err.message) || 'No se pudo cancelar la reserva',
          );
        }
      } finally {
        this.cancellingId = null;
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
      this.reservasStore.resetReservas();
      useTeachersStore().resetTeachers();
      await this.showToast(msg, 'warning');
      this.$router.replace({ path: '/login', query: { redirect: this.$route.fullPath } });
    },
    goLogin() {
      this.$router.push({ path: '/login', query: { redirect: this.$route.fullPath } });
    },
    async confirmLogout() {
      const alert = await alertController.create({
        header: 'Cerrar sesión',
        message: '¿Seguro que quieres cerrar la sesión?',
        buttons: [
          { text: 'Cancelar', role: 'cancel' },
          { text: 'Salir', handler: () => this.doLogout() },
        ],
      });
      await alert.present();
    },
    doLogout() {
      authService.logout();
      this.reservasStore.resetReservas();
      useTeachersStore().resetTeachers();
      this.$router.replace('/login');
    },
  },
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
