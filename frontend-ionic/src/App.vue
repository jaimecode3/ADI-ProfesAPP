<template>
  <ion-app>
    <OfflineBanner />
    <ion-router-outlet />
  </ion-app>
</template>

<script setup lang="ts">
import { IonApp, IonRouterOutlet } from '@ionic/vue';

import OfflineBanner from './components/OfflineBanner.vue';
</script>
