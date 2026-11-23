<template>
  <el-card class="login-form-container" shadow="hover">
    <template #header>
      <h2>Iniciar sesión</h2>
    </template>
    
    <el-alert
      v-if="apiError"
      :title="apiError"
      type="error"
      show-icon
      closable
      style="margin-bottom: 1rem"
      @close="apiError = null"
    />

    <form @submit.prevent="handleSubmit" novalidate>
      <div class="form-group">
        <label for="email">Correo electrónico:</label>
        <el-input
          id="email"
          v-model="email"
          type="email"
          placeholder="ejemplo@correo.com"
          :class="{ 'is-error': errors.email, 'input-error': errors.email }"
          @input="errors.email = null"
        />
        <div v-if="errors.email" class="field-error" style="color: #f56c6c; font-size: 12px; margin-top: 4px">
          {{ errors.email }}
        </div>
      </div>

      <div class="form-group" style="margin-top: 1rem">
        <label for="password">Contraseña:</label>
        <el-input
          id="password"
          v-model="password"
          type="password"
          show-password
          placeholder="Tu contraseña"
          :class="{ 'is-error': errors.password, 'input-error': errors.password }"
          @input="errors.password = null"
        />
        <div v-if="errors.password" class="field-error" style="color: #f56c6c; font-size: 12px; margin-top: 4px">
          {{ errors.password }}
        </div>
      </div>

      <div class="form-actions" style="margin-top: 1.5rem; display: flex; gap: 0.5rem">
        <el-button
          type="primary"
          native-type="submit"
          :loading="loading"
          :disabled="loading"
          class="btn btn-primary"
        >
          {{ loading ? 'Iniciando sesión...' : 'Entrar' }}
        </el-button>
        <el-button
          v-if="showCancel"
          type="default"
          @click="$emit('cancel')"
          class="btn btn-secondary"
        >
          Cancelar
        </el-button>
      </div>
    </form>
  </el-card>
</template>

<script>
import authService from '@/services/authService';
import { ElMessage } from 'element-plus';

export default {
  name: 'LoginForm',
  props: {
    showCancel: {
      type: Boolean,
      default: false
    }
  },
  emits: ['login-success', 'cancel'],
  data() {
    return {
      email: '',
      password: '',
      errors: {
        email: null,
        password: null
      },
      apiError: null,
      loading: false
    };
  },
  methods: {
    validate() {
      this.errors = { email: null, password: null };
      let isValid = true;

      const trimmedEmail = this.email ? this.email.trim() : '';
      if (!trimmedEmail) {
        this.errors.email = 'El correo electrónico es obligatorio';
        isValid = false;
      } else {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(trimmedEmail)) {
          this.errors.email = 'El formato del correo electrónico no es válido';
          isValid = false;
        }
      }

      if (!this.password) {
        this.errors.password = 'La contraseña es obligatoria';
        isValid = false;
      }

      return isValid;
    },
    async handleSubmit() {
      this.apiError = null;

      if (!this.validate()) {
        return;
      }

      this.loading = true;
      try {
        const session = await authService.login(this.email.trim(), this.password);
        ElMessage.success('Sesión iniciada correctamente');
        this.$emit('login-success', session);
      } catch (err) {
        this.apiError = err.message || 'Error al iniciar sesión';
      } finally {
        this.loading = false;
      }
    }
  }
};
</script>

<style scoped>
.login-form-container {
  max-width: 420px;
  margin: 20px auto;
}

.form-group label {
  display: block;
  font-weight: 500;
  margin-bottom: 6px;
  font-size: 14px;
  color: #333;
}
</style>
