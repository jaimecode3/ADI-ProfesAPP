<template>
  <div class="teacher-list-view">
    <TeacherList
      :initial-page="page"
      :initial-search="search"
      @navigate-detail="goToDetail"
      @navigate-create="goToCreate"
      @navigate-edit="goToEdit"
      @query-change="onQueryChange"
    />
  </div>
</template>

<script>
import TeacherList from '@/components/TeacherList.vue';

export default {
  name: 'TeacherListView',
  components: { TeacherList },
  computed: {
    page() {
      const p = parseInt(this.$route.query.page, 10);
      return !isNaN(p) && p > 0 ? p : 1;
    },
    search() {
      return this.$route.query.search || '';
    }
  },
  methods: {
    goToDetail(id) {
      this.$router.push(`/teachers/${id}`);
    },
    goToCreate() {
      this.$router.push('/teachers/new');
    },
    goToEdit(id) {
      this.$router.push(`/teachers/${id}/edit`);
    },
    onQueryChange(newQuery) {
      const currentQuery = this.$route.query;
      if (
        String(currentQuery.page || 1) !== String(newQuery.page || 1) ||
        String(currentQuery.search || '') !== String(newQuery.search || '')
      ) {
        this.$router.replace({
          query: {
            ...currentQuery,
            ...newQuery
          }
        });
      }
    }
  }
};
</script>

<style scoped>
.teacher-list-view {
  max-width: 1000px;
  margin: 0 auto;
}
</style>
