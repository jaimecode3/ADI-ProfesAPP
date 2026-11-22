<template>
  <div class="teacher-form-card" data-testid="teacher-form-card">
    <div class="form-header">
      <h2>{{ isEditMode ? 'Editar Profesor' : 'Crear Nuevo Profesor' }}</h2>
      <p class="subtitle">
        {{ isEditMode ? 'Modifica los datos del perfil del profesor' : 'Completa la información para dar de alta al profesor' }}
      </p>
    </div>

    <!-- Mensaje de error del backend/guardado -->
    <div v-if="teachersStore.saveError" class="alert alert-error" data-testid="save-error-alert">
      <span>{{ teachersStore.saveError }}</span>
    </div>

    <form @submit.prevent="handleSubmit" novalidate>
      <div class="form-group" :class="{ 'has-error': errors.nombre }">
        <label for="nombre">Nombre <span class="required">*</span></label>
        <input
          id="nombre"
          v-model="formData.nombre"
          type="text"
          placeholder="Ej. María"
          data-testid="input-nombre"
        />
        <span v-if="errors.nombre" class="error-msg" data-testid="error-nombre">
          {{ errors.nombre }}
        </span>
      </div>

      <div class="form-group">
        <label for="apellido">Apellido</label>
        <input
          id="apellido"
          v-model="formData.apellido"
          type="text"
          placeholder="Ej. Gómez"
          data-testid="input-apellido"
        />
      </div>

      <div class="form-group" :class="{ 'has-error': errors.tematica_imparte }">
        <label for="tematica_imparte">Materias / Temática que imparte <span class="required">*</span></label>
        <input
          id="tematica_imparte"
          v-model="formData.tematica_imparte"
          type="text"
          placeholder="Ej. Matemáticas, Física (separadas por coma)"
          data-testid="input-tematica"
        />
        <span v-if="errors.tematica_imparte" class="error-msg" data-testid="error-tematica">
          {{ errors.tematica_imparte }}
        </span>
      </div>

      <div class="form-group" :class="{ 'has-error': errors.nivel_educativo_imparte }">
        <label for="nivel_educativo_imparte">Nivel educativo que imparte <span class="required">*</span></label>
        <input
          id="nivel_educativo_imparte"
          v-model="formData.nivel_educativo_imparte"
          type="text"
          placeholder="Ej. Secundaria, Bachillerato, Universidad"
          data-testid="input-nivel"
        />
        <span v-if="errors.nivel_educativo_imparte" class="error-msg" data-testid="error-nivel">
          {{ errors.nivel_educativo_imparte }}
        </span>
      </div>

      <div class="form-group" :class="{ 'has-error': errors.precio_hora }">
        <label for="precio_hora">Precio por hora (€)</label>
        <input
          id="precio_hora"
          v-model="formData.precio_hora"
          type="number"
          min="0"
          step="any"
          placeholder="Ej. 20"
          data-testid="input-precio"
        />
        <span v-if="errors.precio_hora" class="error-msg" data-testid="error-precio">
          {{ errors.precio_hora }}
        </span>
      </div>

      <div class="form-group">
        <label for="biografia">Descripción / Biografía</label>
        <textarea
          id="biografia"
          v-model="formData.biografia"
          rows="4"
          placeholder="Breve reseña sobre experiencia y metodología"
          data-testid="input-biografia"
        ></textarea>
      </div>

      <div class="form-actions">
        <button
          type="button"
          class="btn btn-cancel"
          :disabled="teachersStore.saving"
          @click="handleCancel"
          data-testid="btn-cancel"
        >
          Cancelar
        </button>

        <button
          type="submit"
          class="btn btn-primary"
          :disabled="teachersStore.saving"
          data-testid="btn-submit"
        >
          <span v-if="teachersStore.saving">Guardando...</span>
          <span v-else>{{ isEditMode ? 'Guardar Cambios' : 'Crear Profesor' }}</span>
        </button>
      </div>
    </form>
  </div>
</template>

<script>
import { useTeachersStore } from '@/stores/teachers';

export default {
  name: 'TeacherForm',
  props: {
    teacher: {
      type: Object,
      default: null
    }
  },
  emits: ['save-success', 'cancel'],
  setup() {
    const teachersStore = useTeachersStore();
    return { teachersStore };
  },
  data() {
    return {
      formData: {
        nombre: '',
        apellido: '',
        tematica_imparte: '',
        nivel_educativo_imparte: '',
        precio_hora: '',
        biografia: ''
      },
      errors: {
        nombre: null,
        tematica_imparte: null,
        precio_hora: null
      }
    };
  },
  computed: {
    isEditMode() {
      return Boolean(this.teacher && (this.teacher.id || this.teacher._id));
    }
  },
  mounted() {
    this.teachersStore.clearFeedback();
    this.initForm();
  },
  methods: {
    initForm() {
      if (this.isEditMode) {
        let materias = this.teacher.tematica_imparte || '';
        if (!materias && Array.isArray(this.teacher.materias)) {
          materias = this.teacher.materias.join(', ');
        } else if (!materias && this.teacher.materia) {
          materias = this.teacher.materia;
        }

        this.formData = {
          nombre: this.teacher.nombre || '',
          apellido: this.teacher.apellido || this.teacher.apellidos || '',
          tematica_imparte: materias,
          nivel_educativo_imparte: this.teacher.nivel_educativo_imparte || this.teacher.nivel_educativo || '',
          precio_hora: this.teacher.precio_hora !== undefined ? String(this.teacher.precio_hora) : '',
          biografia: this.teacher.biografia || this.teacher.descripcion || ''
        };
      }
    },

    validate() {
      this.errors = {
        nombre: null,
        tematica_imparte: null,
        nivel_educativo_imparte: null,
        precio_hora: null
      };
      let isValid = true;

      const trimmedNombre = (this.formData.nombre || '').trim();
      if (!trimmedNombre) {
        this.errors.nombre = 'El campo nombre es obligatorio';
        isValid = false;
      } else if (trimmedNombre.length > 100) {
        this.errors.nombre = 'El nombre no puede superar los 100 caracteres';
        isValid = false;
      }

      const trimmedTematica = (this.formData.tematica_imparte || '').trim();
      if (!trimmedTematica) {
        this.errors.tematica_imparte = 'El área o temática de enseñanza es obligatoria';
        isValid = false;
      }

      const trimmedNivel = (this.formData.nivel_educativo_imparte || '').trim();
      if (!trimmedNivel) {
        this.errors.nivel_educativo_imparte = 'El nivel educativo es obligatorio';
        isValid = false;
      }

      if (this.formData.precio_hora !== '' && this.formData.precio_hora !== null) {
        const num = Number(this.formData.precio_hora);
        if (isNaN(num) || num < 0) {
          this.errors.precio_hora = 'El precio por hora debe ser un número mayor o igual a 0';
          isValid = false;
        }
      }

      return isValid;
    },

    async handleSubmit() {
      if (!this.validate()) {
        return;
      }

      const payload = {
        nombre: this.formData.nombre.trim(),
        apellido: (this.formData.apellido || '').trim(),
        tematica_imparte: this.formData.tematica_imparte.trim(),
        areas_ensenanza: this.formData.tematica_imparte.split(',').map(s => s.trim()).filter(Boolean),
        materias: this.formData.tematica_imparte.split(',').map(s => s.trim()).filter(Boolean),
        nivel_educativo_imparte: (this.formData.nivel_educativo_imparte || '').trim(),
        biografia: (this.formData.biografia || '').trim()
      };

      if (this.formData.precio_hora !== '' && this.formData.precio_hora !== null) {
        payload.precio_hora = Number(this.formData.precio_hora);
      }

      try {
        if (this.isEditMode) {
          const id = this.teacher.id || this.teacher._id;
          const result = await this.teachersStore.updateTeacher(id, payload);
          this.$emit('save-success', result);
        } else {
          const result = await this.teachersStore.createTeacher(payload);
          this.$emit('save-success', result);
        }
      } catch (err) {
        // El error se gestiona en teachersStore.saveError y los datos locales permanecen en formData
      }
    },

    handleCancel() {
      this.teachersStore.clearFeedback();
      this.$emit('cancel');
    }
  }
};
</script>

<style scoped>
.teacher-form-card {
  background: #ffffff;
  border-radius: 8px;
  padding: 28px;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.06);
  max-width: 600px;
  margin: 0 auto;
}

.form-header {
  margin-bottom: 24px;
  border-bottom: 1px solid #edf2f7;
  padding-bottom: 14px;
}

.form-header h2 {
  margin: 0 0 6px 0;
  color: #1a202c;
}

.subtitle {
  color: #718096;
  margin: 0;
  font-size: 0.95rem;
}

.alert-error {
  background-color: #fde8e8;
  color: #9b1c1c;
  border: 1px solid #f8b4b4;
  padding: 12px 16px;
  border-radius: 6px;
  margin-bottom: 20px;
}

.form-group {
  margin-bottom: 18px;
  display: flex;
  flex-direction: column;
}

label {
  font-weight: 600;
  margin-bottom: 6px;
  color: #2d3748;
  font-size: 0.9rem;
}

.required {
  color: #e53e3e;
}

input[type="text"],
input[type="number"],
textarea {
  padding: 10px 14px;
  border: 1px solid #cbd5e0;
  border-radius: 6px;
  font-size: 0.95rem;
  font-family: inherit;
  transition: border-color 0.15s;
}

input:focus,
textarea:focus {
  outline: none;
  border-color: #3182ce;
  box-shadow: 0 0 0 3px rgba(49, 130, 206, 0.15);
}

.has-error input {
  border-color: #e53e3e;
}

.error-msg {
  color: #e53e3e;
  font-size: 0.85rem;
  margin-top: 5px;
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 24px;
  padding-top: 18px;
  border-top: 1px solid #edf2f7;
}

.btn {
  padding: 10px 20px;
  border-radius: 6px;
  border: none;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.15s;
}

.btn-primary {
  background-color: #0066cc;
  color: white;
}

.btn-primary:hover:not(:disabled) {
  background-color: #0052a3;
}

.btn-cancel {
  background-color: #edf2f7;
  color: #4a5568;
}

.btn-cancel:hover:not(:disabled) {
  background-color: #e2e8f0;
}

.btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}
</style>
