<template>
  <div class="not-found-view">
    <el-result
      icon="warning"
      title="404 - Página no encontrada"
      sub-title="La dirección a la que intentas acceder o el profesor solicitado no existe."
    >
      <template #extra>
        <router-link to="/">
          <el-button type="primary">Volver al listado</el-button>
        </router-link>
      </template>
    </el-result>
  </div>
</template>

<script>
export default {
  name: 'NotFoundView'
};
</script>

<style scoped>
.not-found-view {
  padding: 3rem 1rem;
  text-align: center;
}
</style>
