<template>
  <div class="teacher-edit-view">
    <el-alert
      v-if="permissionError"
      :title="permissionError"
      type="error"
      show-icon
      :closable="false"
      style="margin-bottom: 1.5rem"
    >
      <template #default>
        <div style="margin-top: 0.5rem">
          <router-link to="/">
            <el-button size="small" type="primary">Volver al listado</el-button>
          </router-link>
        </div>
      </template>
    </el-alert>

    <div v-else-if="loading" class="loading-box">
      <el-skeleton :rows="5" animated />
    </div>

    <TeacherForm
      v-else-if="teacher"
      :teacher="teacher"
      @save-success="onSaveSuccess"
      @cancel="onCancel"
    />
  </div>
</template>

<script>
import TeacherForm from '@/components/TeacherForm.vue';
import { useTeachersStore } from '@/stores/teachers';
import { useSessionStore } from '@/stores/session';
import teacherService from '@/services/teacherService';

export default {
  name: 'TeacherEditView',
  components: { TeacherForm },
  props: {
    id: {
      type: [String, Number],
      required: true
    }
  },
  setup() {
    const teachersStore = useTeachersStore();
    const sessionStore = useSessionStore();
    return { teachersStore, sessionStore };
  },
  data() {
    return {
      teacher: null,
      loading: true,
      permissionError: ''
    };
  },
  async created() {
    await this.fetchTeacher();
  },
  methods: {
    async fetchTeacher() {
      this.loading = true;
      this.permissionError = '';
      try {
        const res = await teacherService.get(this.id);
        const fetched = res.profesor || res;
        if (!fetched || !(fetched.id || fetched._id)) {
          this.$router.replace('/404');
          return;
        }

        // Requisito: Si se intenta editar por URL un profesor ajeno, no se permite y se muestra un mensaje.
        const currentUserId = this.sessionStore.user?.id;
        if (fetched.id_usuario && currentUserId && String(fetched.id_usuario) !== String(currentUserId)) {
          this.permissionError = 'No tienes permiso para editar este profesor porque pertenece a otro usuario.';
          return;
        }

        this.teacher = fetched;
      } catch (err) {
        if (err?.status === 404) {
          this.$router.replace('/404');
        } else {
          this.permissionError = err?.message || 'Error al obtener los datos del profesor.';
        }
      } finally {
        this.loading = false;
      }
    },
    onSaveSuccess() {
      this.$router.push(`/teachers/${this.id}`);
    },
    onCancel() {
      this.$router.push(`/teachers/${this.id}`);
    }
  }
};
</script>

<style scoped>
.teacher-edit-view {
  max-width: 700px;
  margin: 1.5rem auto;
}
.loading-box {
  padding: 2rem;
  background: #fff;
  border-radius: 8px;
}
</style>
