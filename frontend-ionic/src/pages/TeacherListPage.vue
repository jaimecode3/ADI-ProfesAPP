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
      <ion-toolbar>
        <ion-searchbar
          :value="searchText"
          placeholder="Buscar por nombre o apellido"
          :disabled="teachersStore.loading"
          data-testid="teacher-search"
          @ionInput="onSearchInput"
          @ionSearch="onSearch"
        />
        <div class="search-actions">
          <ion-button size="small" :disabled="teachersStore.loading" data-testid="btn-search" @click="onSearch"
            >Buscar</ion-button
          >
          <ion-button
            size="small"
            fill="outline"
            :disabled="teachersStore.loading"
            data-testid="btn-open-filters"
            @click="openFilters"
            >Filtros</ion-button
          >
          <ion-button
            size="small"
            fill="clear"
            :disabled="teachersStore.loading || (!searchText && !hasFilters)"
            data-testid="btn-clear-search"
            @click="clearSearch"
            >Limpiar</ion-button
          >
        </div>
        <div v-if="hasFilters" class="active-chips" data-testid="active-filters">
          <ion-chip v-if="teachersStore.filters.nombre.trim()" data-testid="chip-nombre"
            ><ion-label>Nombre: {{ teachersStore.filters.nombre }}</ion-label></ion-chip
          >
          <ion-chip v-if="teachersStore.filters.materia.trim()" data-testid="chip-materia"
            ><ion-label>Materia: {{ teachersStore.filters.materia }}</ion-label></ion-chip
          >
          <ion-chip v-if="teachersStore.filters.nivel_educativo.trim()" data-testid="chip-nivel"
            ><ion-label>Nivel: {{ teachersStore.filters.nivel_educativo }}</ion-label></ion-chip
          >
        </div>
      </ion-toolbar>
    </ion-header>

    <ion-content :fullscreen="true" ref="content">
      <ion-refresher slot="fixed" @ionRefresh="onRefresh">
        <ion-refresher-content pulling-text="Tira para actualizar" refreshing-text="Actualizando..." />
      </ion-refresher>

      <div
        v-if="teachersStore.loading && teachersStore.items.length > 0"
        class="searching ion-padding ion-text-center"
        data-testid="list-searching"
      >
        <ion-spinner name="lines-small" />
        <p>Buscando...</p>
      </div>

      <div
        v-if="teachersStore.loading && teachersStore.items.length === 0"
        class="state ion-padding ion-text-center"
        data-testid="list-loading"
      >
        <ion-spinner />
        <p>Cargando profesores...</p>
      </div>

      <div
        v-else-if="teachersStore.error && teachersStore.items.length === 0"
        class="state ion-padding ion-text-center"
        data-testid="list-error"
      >
        <p>No se pudo cargar el listado de profesores: {{ teachersStore.error }}</p>
        <ion-button @click="retryFirstPage" data-testid="btn-list-retry">Reintentar</ion-button>
      </div>

      <div
        v-else-if="teachersStore.items.length === 0"
        class="state ion-padding ion-text-center"
        data-testid="list-empty"
      >
        <p v-if="hasFilters">Sin resultados: ningún profesor coincide con la búsqueda.</p>
        <p v-else>Sin datos: no hay profesores disponibles.</p>
      </div>

      <ion-list v-else>
        <ion-item
          v-for="teacher in teachersStore.items"
          :key="teacher.id"
          button
          :router-link="`/tabs/teachers/${teacher.id}`"
          data-testid="teacher-card"
        >
          <ion-label>
            <h2>{{ formatName(teacher) }}</h2>
            <p>{{ formatSubjects(teacher) }}</p>
          </ion-label>
        </ion-item>
      </ion-list>

      <div
        v-if="teachersStore.moreError && teachersStore.items.length > 0"
        class="ion-padding ion-text-center"
        data-testid="list-more-error"
      >
        <p>No se pudieron cargar más profesores: {{ teachersStore.moreError }}</p>
        <ion-button size="small" @click="retryMore" data-testid="btn-more-retry">Reintentar</ion-button>
      </div>

      <div
        v-if="!teachersStore.hasMore && teachersStore.items.length > 0"
        class="ion-padding ion-text-center"
        data-testid="list-end"
      >
        <p>No hay más profesores.</p>
      </div>

      <ion-infinite-scroll
        v-if="teachersStore.hasMore && teachersStore.items.length > 0"
        @ionInfinite="onInfinite"
        data-testid="infinite-scroll"
      >
        <ion-infinite-scroll-content loading-text="Cargando más profesores..." />
      </ion-infinite-scroll>

      <ion-modal :is-open="filtersOpen" @didDismiss="filtersOpen = false">
        <ion-header>
          <ion-toolbar>
            <ion-title>Filtros</ion-title>
            <ion-buttons slot="end">
              <ion-button data-testid="btn-close-filters" @click="filtersOpen = false">Cerrar</ion-button>
            </ion-buttons>
          </ion-toolbar>
        </ion-header>
        <ion-content class="ion-padding">
          <ion-item>
            <ion-input
              label="Materia"
              label-placement="stacked"
              placeholder="Ej.: Matemáticas"
              :value="draftMateria"
              data-testid="input-filter-materia"
              @ionInput="draftMateria = $event.detail.value || ''"
            />
          </ion-item>
          <ion-item>
            <ion-input
              label="Nivel educativo"
              label-placement="stacked"
              placeholder="Ej.: Primaria"
              :value="draftNivel"
              data-testid="input-filter-nivel"
              @ionInput="draftNivel = $event.detail.value || ''"
            />
          </ion-item>
          <ion-button
            expand="block"
            class="ion-margin-top"
            :disabled="teachersStore.loading"
            data-testid="btn-apply-filters"
            @click="applyFilters"
            >Aplicar filtros</ion-button
          >
          <ion-button
            expand="block"
            fill="outline"
            data-testid="btn-clear-draft-filters"
            @click="
              draftMateria = '';
              draftNivel = '';
            "
            >Limpiar filtros</ion-button
          >
        </ion-content>
      </ion-modal>

      <ion-fab v-if="isAuthenticated" vertical="bottom" horizontal="end" slot="fixed" data-testid="fab-add">
        <ion-fab-button @click="goCreate" data-testid="btn-add-teacher">+</ion-fab-button>
      </ion-fab>
    </ion-content>
  </ion-page>
</template>

<script lang="js">
import {
  IonButton,
  IonButtons,
  IonChip,
  IonContent,
  IonFab,
  IonFabButton,
  IonHeader,
  IonInfiniteScroll,
  IonInfiniteScrollContent,
  IonInput,
  IonItem,
  IonLabel,
  IonList,
  IonModal,
  IonPage,
  IonRefresher,
  IonRefresherContent,
  IonSearchbar,
  IonSpinner,
  IonTitle,
  IonToolbar,
  alertController,
  toastController,
} from '@ionic/vue';
import authService from '@/services/authService';
import { useSessionStore } from '@/stores/session';
import { useReservasStore } from '@/stores/reservas';
import { useTeachersStore } from '@/stores/teachers';

export default {
  name: 'TeacherListPage',
  components: {
    IonButton,
    IonButtons,
    IonChip,
    IonContent,
    IonFab,
    IonFabButton,
    IonHeader,
    IonInfiniteScroll,
    IonInfiniteScrollContent,
    IonInput,
    IonItem,
    IonLabel,
    IonList,
    IonModal,
    IonPage,
    IonRefresher,
    IonRefresherContent,
    IonSearchbar,
    IonSpinner,
    IonTitle,
    IonToolbar,
  },
  data() {
    return {
      searchText: '',
      draftMateria: '',
      draftNivel: '',
      filtersOpen: false,
    };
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
    },
    hasFilters() {
      return this.teachersStore.hasActiveFilters();
    },
  },
  async mounted() {
    this.syncFromStore();
    if (this.teachersStore.items.length === 0 && !this.teachersStore.loading) {
      await this.teachersStore.fetchTeachers(1);
      if (!(await this.checkSessionExpired())) {
        await this.ensureFilled();
      }
    }
  },
  async ionViewWillEnter() {
    this.syncFromStore();
    await this.ensureFilled();
    await this.checkSessionExpired();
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
    syncFromStore() {
      const f = this.teachersStore.filters;
      this.searchText = f.nombre || '';
      this.draftMateria = f.materia || '';
      this.draftNivel = f.nivel_educativo || '';
    },
    onSearchInput(event) {
      this.searchText = event.detail.value || '';
    },
    async onSearch() {
      await this.applySearch({});
    },
    openFilters() {
      this.draftMateria = this.teachersStore.filters.materia || '';
      this.draftNivel = this.teachersStore.filters.nivel_educativo || '';
      this.filtersOpen = true;
    },
    async applyFilters() {
      this.filtersOpen = false;
      await this.applySearch({ materia: this.draftMateria.trim(), nivel_educativo: this.draftNivel.trim() });
    },
    async applySearch(overrides) {
      const current = this.teachersStore.filters;
      const filters = {
        nombre: (this.searchText || '').trim(),
        materia: current.materia || '',
        nivel_educativo: current.nivel_educativo || '',
        ...overrides,
      };
      await this.teachersStore.setFilters(filters);
      this.draftMateria = filters.materia;
      this.draftNivel = filters.nivel_educativo;
      if (await this.checkSessionExpired()) return;
      await this.$nextTick();
      await this.scrollToTop();
      await this.ensureFilled();
    },
    async clearSearch() {
      this.searchText = '';
      this.draftMateria = '';
      this.draftNivel = '';
      await this.teachersStore.clearFilters();
      if (await this.checkSessionExpired()) return;
      await this.$nextTick();
      await this.scrollToTop();
      await this.ensureFilled();
    },
    async scrollToTop() {
      try {
        const scrollEl = await this.$refs.content.$el.getScrollElement();
        scrollEl.scrollTo(0, 0);
      } catch {
        // Sin acceso al scroll (test/entorno): sin efecto
      }
    },
    async showToast(message, color = 'danger') {
      const toast = await toastController.create({ message, duration: 2500, color, position: 'bottom' });
      await toast.present();
    },
    // It.26: 401 en pantalla pública -> invitado, búsqueda limpia, toast, sin navegar a /login
    async checkSessionExpired() {
      const sessionStore = useSessionStore();
      const msg = sessionStore.sessionExpiredMessage;
      if (!msg) return false;
      sessionStore.clearExpiredMessage();
      this.teachersStore.resetTeachers();
      useReservasStore().resetReservas();
      this.searchText = '';
      this.draftMateria = '';
      this.draftNivel = '';
      await this.showToast(msg, 'warning');
      await this.teachersStore.fetchTeachers(1);
      await this.ensureFilled();
      return true;
    },
    async onInfinite(event) {
      await this.teachersStore.fetchNextPage();
      event.target.complete();
      if (await this.checkSessionExpired()) return;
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
        let scrollEl;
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
        if (!(await this.checkSessionExpired())) {
          await this.showToast((err && err.message) || 'No se pudo actualizar el listado');
        }
      } finally {
        event.target.complete();
      }
    },
    async retryFirstPage() {
      await this.teachersStore.fetchTeachers(1);
      if (!(await this.checkSessionExpired())) {
        await this.ensureFilled();
      }
    },
    async retryMore() {
      await this.teachersStore.fetchNextPage();
      if (!(await this.checkSessionExpired())) {
        await this.ensureFilled();
      }
    },
    goLogin() {
      this.$router.push('/login');
    },
    goCreate() {
      this.$router.push('/tabs/teachers/new');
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
      this.teachersStore.resetTeachers();
      useReservasStore().resetReservas();
      this.searchText = '';
      this.draftMateria = '';
      this.draftNivel = '';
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
.search-actions {
  display: flex;
  gap: 4px;
  padding: 0 8px 8px;
  flex-wrap: wrap;
}
.active-chips {
  display: flex;
  gap: 4px;
  padding: 0 8px 8px;
  flex-wrap: wrap;
}
.searching p {
  margin: 4px 0 0;
}
ion-item h2 {
  font-size: 1.2rem;
  font-weight: 600;
}
</style>
