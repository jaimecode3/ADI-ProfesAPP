<template>
  <div v-if="!online" class="offline-banner" data-testid="offline-banner" role="status">Sin conexión</div>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue';

const online = ref(typeof navigator === 'undefined' ? true : navigator.onLine);

function update() {
  online.value = navigator.onLine;
}

onMounted(() => {
  update();
  window.addEventListener('online', update);
  window.addEventListener('offline', update);
});

onBeforeUnmount(() => {
  window.removeEventListener('online', update);
  window.removeEventListener('offline', update);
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
