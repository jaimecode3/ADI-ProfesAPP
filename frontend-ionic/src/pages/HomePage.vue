<template>
  <ion-page>
    <ion-header :translucent="true">
      <ion-toolbar>
        <ion-title>App Profes</ion-title>
        <ion-buttons slot="end">
          <ion-button @click="confirmLogout">Salir</ion-button>
        </ion-buttons>
      </ion-toolbar>
    </ion-header>

    <ion-content :fullscreen="true" class="ion-padding">
      <div id="container">
        <strong>Hola, {{ userName }}</strong>
        <p>Pantalla principal provisional (iteración 22).</p>
      </div>
    </ion-content>
  </ion-page>
</template>

<script>
import {
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonPage,
  IonTitle,
  IonToolbar,
  alertController
} from '@ionic/vue';
import authService from '@/services/authService';
import { useSessionStore } from '@/stores/session';

export default {
  name: 'HomePage',
  components: { IonButton, IonButtons, IonContent, IonHeader, IonPage, IonTitle, IonToolbar },
  computed: {
    userName() {
      const sessionStore = useSessionStore();
      return (sessionStore.user && sessionStore.user.nombre) || '';
    }
  },
  methods: {
    async confirmLogout() {
      const alert = await alertController.create({
        header: 'Cerrar sesión',
        message: '¿Seguro que quieres cerrar la sesión?',
        buttons: [
          { text: 'Cancelar', role: 'cancel' },
          {
            text: 'Salir',
            handler: () => {
              this.doLogout();
            }
          }
        ]
      });
      await alert.present();
    },
    doLogout() {
      authService.logout();
      this.$router.replace('/login');
    }
  }
};
</script>

<style scoped>
#container {
  text-align: center;

  position: absolute;
  left: 0;
  right: 0;
  top: 50%;
  transform: translateY(-50%);
}

#container strong {
  font-size: 20px;
  line-height: 26px;
}

#container p {
  font-size: 16px;
  line-height: 22px;

  color: #8c8c8c;

  margin: 0;
}
</style>
