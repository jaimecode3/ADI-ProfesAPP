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
      <p v-if="errors.tematica_imparte" class="field-error" data-testid="error-tematica">
        {{ errors.tematica_imparte }}
      </p>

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
      <p v-if="errors.nivel_educativo_imparte" class="field-error" data-testid="error-nivel">
        {{ errors.nivel_educativo_imparte }}
      </p>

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

    <div data-testid="horarios-section">
      <h2 class="ion-padding-horizontal">Horas disponibles (máx. 5)</h2>
      <ion-list class="slots-list">
        <div v-for="(slot, idx) in formData.horarios" :key="idx" class="slot-card" data-testid="slot-card">
          <ion-item>
            <ion-input
              v-model="slot.fecha"
              label="Fecha"
              label-placement="stacked"
              type="date"
              data-testid="input-slot-fecha"
            />
          </ion-item>
          <ion-item>
            <ion-input
              v-model="slot.hora_inicio"
              label="Hora inicio"
              label-placement="stacked"
              type="time"
              data-testid="input-slot-hora-inicio"
            />
          </ion-item>
          <ion-item>
            <ion-input
              v-model="slot.hora_fin"
              label="Hora fin"
              label-placement="stacked"
              type="time"
              data-testid="input-slot-hora-fin"
            />
            <ion-button
              slot="end"
              fill="clear"
              color="danger"
              data-testid="btn-remove-horario"
              @click="removeHorario(idx)"
            >
              Quitar
            </ion-button>
          </ion-item>
        </div>
      </ion-list>
      <p v-if="errors.horarios" class="field-error" data-testid="error-horarios">{{ errors.horarios }}</p>
      <div class="ion-padding-horizontal">
        <ion-button
          fill="outline"
          expand="block"
          :disabled="formData.horarios.length >= maxHorarios"
          data-testid="btn-add-horario"
          @click="addHorario"
        >
          Añadir horario ({{ formData.horarios.length }}/{{ maxHorarios }})
        </ion-button>
      </div>
    </div>

    <div class="ion-padding">
      <ion-button type="submit" expand="block" :disabled="saving" data-testid="btn-submit">
        <ion-spinner v-if="saving" name="crescent" />
        {{ saving ? 'Guardando...' : submitLabel }}
      </ion-button>
    </div>
  </form>
</template>

<script lang="js">
import { IonButton, IonInput, IonItem, IonList, IonSelect, IonSelectOption, IonSpinner, IonTextarea } from '@ionic/vue';
import {
  MAX_HORARIOS,
  TEACHER_NIVELES,
  formDataToPayload,
  teacherToFormData,
  validateTeacherForm,
} from '@/utils/validateTeacher';

export default {
  name: 'TeacherForm',
  components: { IonButton, IonInput, IonItem, IonList, IonSelect, IonSelectOption, IonSpinner, IonTextarea },
  props: {
    teacher: { type: Object, default: null },
    saving: { type: Boolean, default: false },
    submitLabel: { type: String, default: 'Guardar' },
  },
  emits: ['save'],
  data() {
    const formData = teacherToFormData(this.teacher || {});
    if (!formData.horarios.length) {
      formData.horarios = [{ fecha: '', hora_inicio: '', hora_fin: '' }];
    }
    return {
      formData,
      errors: {
        nombre: null,
        tematica_imparte: null,
        nivel_educativo_imparte: null,
        biografia: null,
        precio_hora: null,
        horarios: null,
      },
      niveles: TEACHER_NIVELES,
      maxHorarios: MAX_HORARIOS,
      initialSnapshot: '',
    };
  },
  mounted() {
    this.initialSnapshot = JSON.stringify(this.formData);
  },
  methods: {
    addHorario() {
      if (this.formData.horarios.length >= this.maxHorarios) return;
      this.formData.horarios.push({ fecha: '', hora_inicio: '', hora_fin: '' });
    },
    removeHorario(idx) {
      this.formData.horarios.splice(idx, 1);
    },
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
    },
  },
};
</script>

<style scoped>
/* Cada horario en su propio recuadro redondeado, con hueco entre ellos */
.slots-list {
  --background: transparent;
  background: transparent;
}

.slot-card {
  border: 1.5px solid var(--ion-color-medium, #92949c);
  border-radius: 12px;
  margin: 12px 16px;
  overflow: hidden;
}

.field-error {
  color: var(--ion-color-danger, #eb445a);
  font-size: 0.85rem;
  margin: 4px 16px 8px;
}
</style>
