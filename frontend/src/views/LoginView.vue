<template>
  <div class="login-view-container">
    <LoginForm
      :show-cancel="false"
      @login-success="onLoginSuccess"
    />
  </div>
</template>

<script>
import LoginForm from '@/components/LoginForm.vue';

export default {
  name: 'LoginView',
  components: { LoginForm },
  methods: {
    onLoginSuccess() {
      const redirect = this.$route.query.redirect || '/';
      this.$router.push(redirect);
    }
  }
};
</script>

<style scoped>
.login-view-container {
  max-width: 480px;
  margin: 2rem auto;
}
</style>
