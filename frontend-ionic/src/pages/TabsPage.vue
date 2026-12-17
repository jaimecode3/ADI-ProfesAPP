<template>
  <ion-page>
    <ion-tabs>
      <ion-router-outlet />
      <ion-tab-bar slot="bottom">
        <ion-tab-button tab="teachers" href="/tabs/teachers">
          <ion-label>Profesores</ion-label>
        </ion-tab-button>
        <ion-tab-button tab="reservas" href="/tabs/reservas">
          <ion-label>Mis reservas</ion-label>
        </ion-tab-button>
      </ion-tab-bar>
    </ion-tabs>
  </ion-page>
</template>

<script setup lang="ts">
import { IonLabel, IonPage, IonRouterOutlet, IonTabBar, IonTabButton, IonTabs } from '@ionic/vue';
</script>
