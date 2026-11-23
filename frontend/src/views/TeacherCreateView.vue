<template>
  <div class="teacher-create-view">
    <TeacherForm
      @save-success="onSaveSuccess"
      @cancel="onCancel"
    />
  </div>
</template>

<script>
import TeacherForm from '@/components/TeacherForm.vue';

export default {
  name: 'TeacherCreateView',
  components: { TeacherForm },
  methods: {
    onSaveSuccess(createdTeacher) {
      if (createdTeacher && createdTeacher.id) {
        this.$router.push(`/teachers/${createdTeacher.id}`);
      } else {
        this.$router.push('/');
      }
    },
    onCancel() {
      this.$router.push('/');
    }
  }
};
</script>

<style scoped>
.teacher-create-view {
  max-width: 700px;
  margin: 1.5rem auto;
}
</style>
