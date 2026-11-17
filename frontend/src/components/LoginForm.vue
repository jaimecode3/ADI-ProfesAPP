<template>
  <div class="login-form-container">
    <h2>Iniciar sesión</h2>
    
    <div v-if="apiError" class="alert alert-error" role="alert">
      {{ apiError }}
    </div>

    <form @submit.prevent="handleSubmit" novalidate>
      <div class="form-group">
        <label for="email">Correo electrónico:</label>
        <input
          id="email"
          v-model="email"
          type="email"
          placeholder="ejemplo@correo.com"
          :class="{ 'input-error': errors.email }"
          @input="errors.email = null"
        />
        <span v-if="errors.email" class="field-error">{{ errors.email }}</span>
      </div>

      <div class="form-group">
        <label for="password">Contraseña:</label>
        <input
          id="password"
          v-model="password"
          type="password"
          placeholder="Tu contraseña"
          :class="{ 'input-error': errors.password }"
          @input="errors.password = null"
        />
        <span v-if="errors.password" class="field-error">{{ errors.password }}</span>
      </div>

      <div class="form-actions">
        <button type="submit" :disabled="loading" class="btn btn-primary">
          {{ loading ? 'Iniciando sesión...' : 'Entrar' }}
        </button>
        <button v-if="showCancel" type="button" @click="$emit('cancel')" class="btn btn-secondary">
          Cancelar
        </button>
      </div>
    </form>
  </div>
</template>

<script>
import authService from '@/services/authService';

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

      const trimmedEmail = this.email.trim();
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
  max-width: 400px;
  margin: 20px auto;
  padding: 24px;
  background: #ffffff;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.login-form-container h2 {
  margin-top: 0;
  margin-bottom: 20px;
  color: #333;
}

.form-group {
  margin-bottom: 16px;
  display: flex;
  flex-direction: column;
}

.form-group label {
  font-weight: bold;
  margin-bottom: 6px;
  font-size: 14px;
  color: #444;
}

.form-group input {
  padding: 10px 12px;
  border: 1px solid #ccc;
  border-radius: 4px;
  font-size: 14px;
  transition: border-color 0.2s;
}

.form-group input:focus {
  outline: none;
  border-color: #0066cc;
}

.form-group input.input-error {
  border-color: #d32f2f;
  background-color: #fff8f8;
}

.field-error {
  color: #d32f2f;
  font-size: 12px;
  margin-top: 4px;
}

.alert-error {
  background-color: #ffebee;
  color: #c62828;
  padding: 10px 14px;
  border-radius: 4px;
  margin-bottom: 16px;
  font-size: 14px;
  border: 1px solid #ffcdd2;
}

.form-actions {
  display: flex;
  gap: 12px;
  margin-top: 20px;
}

.btn {
  padding: 10px 16px;
  border-radius: 4px;
  font-size: 14px;
  font-weight: bold;
  cursor: pointer;
  border: none;
}

.btn-primary {
  background-color: #0066cc;
  color: white;
  flex: 1;
}

.btn-primary:hover:not(:disabled) {
  background-color: #0052a3;
}

.btn-primary:disabled {
  background-color: #99c2ea;
  cursor: not-allowed;
}

.btn-secondary {
  background-color: #e0e0e0;
  color: #333;
}

.btn-secondary:hover {
  background-color: #d0d0d0;
}
</style>
