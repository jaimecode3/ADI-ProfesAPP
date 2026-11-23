<template>
  <div class="teacher-detail-view">
    <TeacherDetail
      :teacher-id="id"
      @back="goBack"
      @edit="goToEdit"
      @delete-success="onDeleteSuccess"
      @not-found="onNotFound"
    />
  </div>
</template>

<script>
import TeacherDetail from '@/components/TeacherDetail.vue';

export default {
  name: 'TeacherDetailView',
  components: { TeacherDetail },
  props: {
    id: {
      type: [String, Number],
      required: true
    }
  },
  methods: {
    goBack() {
      if (typeof window !== 'undefined' && window.history && window.history.length > 1) {
        this.$router.back();
      } else {
        this.$router.push('/');
      }
    },
    goToEdit(teacherId) {
      this.$router.push(`/teachers/${teacherId}/edit`);
    },
    onDeleteSuccess() {
      this.$router.push('/');
    },
    onNotFound() {
      this.$router.replace('/404');
    }
  }
};
</script>

<style scoped>
.teacher-detail-view {
  max-width: 900px;
  margin: 1.5rem auto;
}
</style>
