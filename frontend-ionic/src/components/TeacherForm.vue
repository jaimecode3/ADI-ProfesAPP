<template>
  <form @submit.prevent="handleSubmit" data-testid="teacher-form">
    <ion-list>
      <ion-item>
        <ion-input
          v-model="formData.nombre"
          label="Nombre *"
          label-placement="stacked"
          type="text"
          data-testid="input-nombre"
        />
      </ion-item>
      <p v-if="errors.nombre" class="field-error" data-testid="error-nombre">{{ errors.nombre }}</p>

      <ion-item>
        <ion-input
          v-model="formData.apellido"
          label="Apellido"
          label-placement="stacked"
          type="text"
          data-testid="input-apellido"
        />
      </ion-item>

      <ion-item>
        <ion-input
          v-model="formData.tematica_imparte"
          label="Materias * (máx. 5, separadas por coma)"
          label-placement="stacked"
          type="text"
          data-testid="input-tematica"
        />
      </ion-item>
      <p v-if="errors.tematica_imparte" class="field-error" data-testid="error-tematica">{{ errors.tematica_imparte }}</p>

      <ion-item>
        <ion-select
          v-model="formData.nivel_educativo_imparte"
          label="Nivel educativo *"
          label-placement="stacked"
          data-testid="input-nivel"
        >
          <ion-select-option v-for="n in niveles" :key="n" :value="n">{{ n }}</ion-select-option>
        </ion-select>
      </ion-item>
      <p v-if="errors.nivel_educativo_imparte" class="field-error" data-testid="error-nivel">{{ errors.nivel_educativo_imparte }}</p>

      <ion-item>
        <ion-input
          v-model="formData.precio_hora"
          label="Precio por hora (€)"
          label-placement="stacked"
          type="number"
          inputmode="decimal"
          min="0"
          data-testid="input-precio"
        />
      </ion-item>
      <p v-if="errors.precio_hora" class="field-error" data-testid="error-precio">{{ errors.precio_hora }}</p>

      <ion-item>
        <ion-textarea
          v-model="formData.biografia"
          label="Biografía / descripción"
          label-placement="stacked"
          :maxlength="100"
          :counter="true"
          data-testid="input-biografia"
        />
      </ion-item>
      <p v-if="errors.biografia" class="field-error" data-testid="error-biografia">{{ errors.biografia }}</p>
    </ion-list>

    <div class="ion-padding">
      <ion-button type="submit" expand="block" :disabled="saving" data-testid="btn-submit">
        <ion-spinner v-if="saving" name="crescent" />
        {{ saving ? 'Guardando...' : submitLabel }}
      </ion-button>
    </div>
  </form>
</template>

<script>
import {
  IonButton,
  IonInput,
  IonItem,
  IonList,
  IonSelect,
  IonSelectOption,
  IonSpinner,
  IonTextarea
} from '@ionic/vue';
import { TEACHER_NIVELES, formDataToPayload, teacherToFormData, validateTeacherForm } from '@/utils/validateTeacher';

export default {
  name: 'TeacherForm',
  components: { IonButton, IonInput, IonItem, IonList, IonSelect, IonSelectOption, IonSpinner, IonTextarea },
  props: {
    teacher: { type: Object, default: null },
    saving: { type: Boolean, default: false },
    submitLabel: { type: String, default: 'Guardar' }
  },
  emits: ['save'],
  data() {
    return {
      formData: teacherToFormData(this.teacher || {}),
      errors: { nombre: null, tematica_imparte: null, nivel_educativo_imparte: null, biografia: null, precio_hora: null },
      niveles: TEACHER_NIVELES,
      initialSnapshot: ''
    };
  },
  mounted() {
    this.initialSnapshot = JSON.stringify(this.formData);
  },
  methods: {
    isDirty() {
      return JSON.stringify(this.formData) !== this.initialSnapshot;
    },
    markClean() {
      this.initialSnapshot = JSON.stringify(this.formData);
    },
    handleSubmit() {
      const { valid, errors } = validateTeacherForm(this.formData);
      this.errors = errors;
      if (!valid) return;
      this.$emit('save', formDataToPayload(this.formData));
    }
  }
};
</script>

<style scoped>
.field-error {
  color: var(--ion-color-danger, #eb445a);
  font-size: 0.85rem;
  margin: 4px 16px 8px;
}
</style>
