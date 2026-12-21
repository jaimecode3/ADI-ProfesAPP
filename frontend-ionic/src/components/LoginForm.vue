<template>
  <form @submit.prevent="handleSubmit" novalidate>
    <ion-item>
      <ion-input
        v-model="email"
        type="email"
        inputmode="email"
        label="Correo electrónico"
        label-placement="stacked"
        placeholder="ejemplo@correo.com"
        autocomplete="email"
        @ionInput="errors.email = null"
      />
    </ion-item>
    <ion-note v-if="errors.email" color="danger">{{ errors.email }}</ion-note>

    <ion-item>
      <ion-input
        v-model="password"
        type="password"
        label="Contraseña"
        label-placement="stacked"
        placeholder="Tu contraseña"
        autocomplete="current-password"
        @ionInput="errors.password = null"
      >
        <ion-input-password-toggle slot="end" />
      </ion-input>
    </ion-item>
    <ion-note v-if="errors.password" color="danger">{{ errors.password }}</ion-note>

    <ion-button expand="block" type="submit" :disabled="loading" style="margin-top: 1rem">
      <ion-spinner v-if="loading" name="crescent" />
      {{ loading ? 'Entrando...' : 'Entrar' }}
    </ion-button>
  </form>
</template>

<script lang="js">
import { IonButton, IonInput, IonInputPasswordToggle, IonItem, IonNote, IonSpinner, toastController } from '@ionic/vue';
import authService from '@/services/authService';

export default {
  name: 'LoginForm',
  components: { IonButton, IonInput, IonInputPasswordToggle, IonItem, IonNote, IonSpinner },
  emits: ['login-success'],
  data() {
    return {
      email: '',
      password: '',
      errors: { email: null, password: null },
      loading: false,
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
      if (!this.validate()) return;
      this.loading = true;
      try {
        const session = await authService.login(this.email.trim(), this.password);
        this.$emit('login-success', session);
      } catch (err) {
        const toast = await toastController.create({
          message: err.message || 'Error al iniciar sesión',
          duration: 3000,
          color: 'danger',
          position: 'bottom',
        });
        await toast.present();
      } finally {
        this.loading = false;
      }
    },
  },
};
</script>
