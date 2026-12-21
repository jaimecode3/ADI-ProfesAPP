<template>
  <ion-page>
    <ion-header :translucent="true">
      <ion-toolbar>
        <ion-title>Iniciar sesión</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content :fullscreen="true" class="ion-padding">
      <LoginForm @login-success="onLoginSuccess" />
    </ion-content>
  </ion-page>
</template>

<script lang="js">
import { IonContent, IonHeader, IonPage, IonTitle, IonToolbar, toastController } from '@ionic/vue';
import LoginForm from '@/components/LoginForm.vue';
import { useReservasStore } from '@/stores/reservas';
import { useSessionStore } from '@/stores/session';
import { useTeachersStore } from '@/stores/teachers';

export default {
  name: 'LoginPage',
  components: { IonContent, IonHeader, IonPage, IonTitle, IonToolbar, LoginForm },
  mounted() {
    this.showExpiredNotice();
  },
  methods: {
    onLoginSuccess() {
      const teachersStore = useTeachersStore();
      teachersStore.resetTeachers();
      useReservasStore().resetReservas();
      const redirect = this.$route.query.redirect || '/tabs/teachers';
      this.$router.replace(redirect);
    },
    async showExpiredNotice() {
      const sessionStore = useSessionStore();
      if (sessionStore.sessionExpiredMessage) {
        const toast = await toastController.create({
          message: sessionStore.sessionExpiredMessage,
          duration: 3000,
          color: 'warning',
          position: 'bottom',
        });
        await toast.present();
        sessionStore.clearExpiredMessage();
      }
    },
  },
};
</script>
