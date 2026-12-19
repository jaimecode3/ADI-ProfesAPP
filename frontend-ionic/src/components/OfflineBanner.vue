<template>
  <div v-if="!online" class="offline-banner" data-testid="offline-banner" role="status">Sin conexión</div>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue';

const online = ref(typeof navigator === 'undefined' ? true : navigator.onLine);

function update() {
  online.value = navigator.onLine;
}

// El WebView de Android en emulador mantiene navigator.onLine=true incluso
// en modo avión; por eso http.js avisa también cuando una petición falla sin
// respuesta del servidor (app:offline) y cuando vuelve a tener éxito
// (app:online).
function markOffline() {
  online.value = false;
}

function markOnline() {
  online.value = true;
}

onMounted(() => {
  update();
  window.addEventListener('online', update);
  window.addEventListener('offline', update);
  window.addEventListener('app:offline', markOffline);
  window.addEventListener('app:online', markOnline);
});

onBeforeUnmount(() => {
  window.removeEventListener('online', update);
  window.removeEventListener('offline', update);
  window.removeEventListener('app:offline', markOffline);
  window.removeEventListener('app:online', markOnline);
});
</script>

<style scoped>
.offline-banner {
  background: var(--ion-color-danger, #c5000f);
  color: #fff;
  font-size: 14px;
  padding: 8px;
  text-align: center;
  position: relative;
  z-index: 1000;
}
</style>
