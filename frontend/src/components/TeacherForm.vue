<template>
  <el-card class="teacher-form-card" data-testid="teacher-form-card" shadow="hover">
    <template #header>
      <div class="form-header">
        <h2>{{ isEditMode ? 'Editar Profesor' : 'Crear Nuevo Profesor' }}</h2>
        <p class="subtitle">
          {{ isEditMode ? 'Modifica los datos del perfil del profesor' : 'Completa la información para dar de alta al profesor' }}
        </p>
      </div>
    </template>

    <!-- Mensaje de error del backend/guardado con el-alert -->
    <el-alert
      v-if="teachersStore.saveError"
      :title="teachersStore.saveError"
      type="error"
      show-icon
      closable
      style="margin-bottom: 20px"
      data-testid="save-error-alert"
      @close="teachersStore.saveError = null"
    />

    <form @submit.prevent="handleSubmit" novalidate>
      <div class="form-group" :class="{ 'has-error': errors.nombre }">
        <label for="nombre">Nombre <span class="required">*</span></label>
        <el-input
          id="nombre"
          v-model="formData.nombre"
          placeholder="Ej. María"
          data-testid="input-nombre"
          :class="{ 'is-error': errors.nombre }"
        />
        <span v-if="errors.nombre" class="error-msg" data-testid="error-nombre">
          {{ errors.nombre }}
        </span>
      </div>

      <div class="form-group">
        <label for="apellido">Apellido</label>
        <el-input
          id="apellido"
          v-model="formData.apellido"
          placeholder="Ej. Gómez"
          data-testid="input-apellido"
        />
      </div>

      <div class="form-group" :class="{ 'has-error': errors.tematica_imparte }">
        <label for="tematica_imparte">Materias / Temática que imparte (máx. 5, separadas por coma) <span class="required">*</span></label>
        <el-input
          id="tematica_imparte"
          v-model="formData.tematica_imparte"
          placeholder="Ej. Matemáticas, Física (separadas por coma)"
          data-testid="input-tematica"
          :class="{ 'is-error': errors.tematica_imparte }"
        />
        <span v-if="errors.tematica_imparte" class="error-msg" data-testid="error-tematica">
          {{ errors.tematica_imparte }}
        </span>
      </div>

      <div class="form-group" :class="{ 'has-error': errors.nivel_educativo_imparte }">
        <label for="nivel_educativo_imparte">Nivel educativo que imparte (máx. 30 caracteres) <span class="required">*</span></label>
        <el-input
          id="nivel_educativo_imparte"
          v-model="formData.nivel_educativo_imparte"
          placeholder="Ej. Secundaria, Bachillerato, Universidad"
          data-testid="input-nivel"
          :class="{ 'is-error': errors.nivel_educativo_imparte }"
        />
        <span v-if="errors.nivel_educativo_imparte" class="error-msg" data-testid="error-nivel">
          {{ errors.nivel_educativo_imparte }}
        </span>
      </div>

      <div class="form-group" :class="{ 'has-error': errors.precio_hora }">
        <label for="precio_hora">Precio por hora (€)</label>
        <el-input
          id="precio_hora"
          v-model="formData.precio_hora"
          type="number"
          min="0"
          step="any"
          placeholder="Ej. 20"
          data-testid="input-precio"
          :class="{ 'is-error': errors.precio_hora }"
        />
        <span v-if="errors.precio_hora" class="error-msg" data-testid="error-precio">
          {{ errors.precio_hora }}
        </span>
      </div>

      <div class="form-group">
        <label for="biografia">Descripción / Biografía (máx. 100 caracteres)</label>
        <el-input
          id="biografia"
          v-model="formData.biografia"
          type="textarea"
          :rows="4"
          placeholder="Breve reseña sobre experiencia y metodología"
          data-testid="input-biografia"
        />
        <span v-if="errors.biografia" class="error-msg" data-testid="error-biografia">
          {{ errors.biografia }}
        </span>
      </div>

      <div class="form-group slots-group">
        <label>Franjas horarias (opcional)</label>
        <p class="slots-hint">Elige un día posterior a hoy y una hora de inicio/fin para cada franja. Formatos: día <code>AAAA-MM-DD</code> y hora <code>HH:MM</code> (24h).</p>
        <div class="slot-input-row">
          <el-input
            v-model="slotInput.fecha"
            type="date"
            data-testid="input-slot-fecha"
            placeholder="AAAA-MM-DD"
            :min="minSlotDate"
            :class="{ 'is-error': slotInputErrors.fecha }"
          />
          <el-input
            v-model="slotInput.horaInicio"
            type="time"
            data-testid="input-slot-inicio"
            placeholder="HH:MM"
            :class="{ 'is-error': slotInputErrors.horaInicio || slotInputErrors.horaFin }"
          />
          <el-input
            v-model="slotInput.horaFin"
            type="time"
            data-testid="input-slot-fin"
            placeholder="HH:MM"
            :class="{ 'is-error': slotInputErrors.horaFin }"
          />
          <el-button
            type="success"
            data-testid="btn-add-slot"
            @click="addSlot"
          >
            Añadir franja
          </el-button>
        </div>
        <span v-if="slotInputErrors.fecha" class="error-msg" data-testid="error-slot-fecha">
          {{ slotInputErrors.fecha }}
        </span>
        <span v-if="slotInputErrors.horaInicio" class="error-msg" data-testid="error-slot-inicio">
          {{ slotInputErrors.horaInicio }}
        </span>
        <span v-if="slotInputErrors.horaFin" class="error-msg" data-testid="error-slot-fin">
          {{ slotInputErrors.horaFin }}
        </span>
        <span v-if="slotInputErrors.general" class="error-msg" data-testid="error-slot-general">
          {{ slotInputErrors.general }}
        </span>

        <ul v-if="slots.length" class="slots-list" data-testid="slot-list">
          <li v-for="(slot, idx) in slots" :key="slot.fecha_hora_inicio + '-' + idx" class="slot-item">
            <span data-testid="slot-label">{{ formatSlotLabel(slot) }}</span>
            <el-button
              type="danger"
              size="small"
              :data-testid="`btn-remove-slot-${idx}`"
              @click="removeSlot(idx)"
            >
              Quitar
            </el-button>
          </li>
        </ul>
        <p v-else class="slots-empty">Sin franjas añadidas. Puedes crear el profesor sin franjas y añadirlas después.</p>
        <span v-if="errors.horarios" class="error-msg" data-testid="error-horarios">
          {{ errors.horarios }}
        </span>
      </div>

      <div class="form-actions">
        <el-button
          type="default"
          class="btn btn-cancel"
          :disabled="teachersStore.saving"
          @click="handleCancel"
          data-testid="btn-cancel"
        >
          Cancelar
        </el-button>
        <el-button
          type="primary"
          native-type="submit"
          class="btn btn-primary"
          :loading="teachersStore.saving"
          :disabled="teachersStore.saving"
          data-testid="btn-submit"
        >
          {{ teachersStore.saving ? 'Guardando...' : (isEditMode ? 'Guardar Cambios' : 'Crear Profesor') }}
        </el-button>
      </div>
    </form>
  </el-card>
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
        nivel_educativo_imparte: null,
        biografia: null,
        precio_hora: null,
        horarios: null
      },
      slotInput: {
        fecha: '',
        horaInicio: '',
        horaFin: ''
      },
      slotInputErrors: {
        fecha: null,
        horaInicio: null,
        horaFin: null,
        general: null
      },
      slots: []
    };
  },
  computed: {
    isEditMode() {
      return Boolean(this.teacher && (this.teacher.id || this.teacher._id));
    },
    minSlotDate() {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      const y = tomorrow.getFullYear();
      const m = String(tomorrow.getMonth() + 1).padStart(2, '0');
      const d = String(tomorrow.getDate()).padStart(2, '0');
      return `${y}-${m}-${d}`;
    }
  },
  mounted() {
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

        const existing = this.teacher.horarios || this.teacher.disponibilidad || [];
        if (Array.isArray(existing)) {
          this.slots = existing
            .filter((s) => s && s.fecha_hora_inicio && s.fecha_hora_fin)
            .map((s) => ({
              fecha_hora_inicio: s.fecha_hora_inicio,
              fecha_hora_fin: s.fecha_hora_fin
            }));
        }
      } else {
        this.slots = [];
      }
      this.slotInput = { fecha: '', horaInicio: '', horaFin: '' };
      this.slotInputErrors = { fecha: null, horaInicio: null, horaFin: null, general: null };
    },

    isValidDateFormat(fecha) {
      if (typeof fecha !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(fecha)) return false;
      const [y, m, d] = fecha.split('-').map(Number);
      if (m < 1 || m > 12 || d < 1 || d > 31) return false;
      const dt = new Date(y, m - 1, d);
      return dt.getFullYear() === y && dt.getMonth() === m - 1 && dt.getDate() === d;
    },

    isValidTimeFormat(hora) {
      return typeof hora === 'string' && /^([01]\d|2[0-3]):([0-5]\d)$/.test(hora);
    },

    isFutureDate(fecha) {
      if (!this.isValidDateFormat(fecha)) return false;
      const [y, m, d] = fecha.split('-').map(Number);
      const slotDay = new Date(y, m - 1, d);
      slotDay.setHours(0, 0, 0, 0);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      return slotDay.getTime() > today.getTime();
    },

    timeToMinutes(hora) {
      const [h, min] = hora.split(':').map(Number);
      return h * 60 + min;
    },

    buildSlotISO(fecha, hora) {
      const dt = new Date(`${fecha}T${hora}:00`);
      if (Number.isNaN(dt.getTime())) return null;
      return dt.toISOString();
    },

    slotsOverlap(aInicio, aFin, bInicio, bFin) {
      return new Date(aInicio).getTime() < new Date(bFin).getTime() &&
        new Date(bInicio).getTime() < new Date(aFin).getTime();
    },

    formatSlotLabel(slot) {
      if (!slot || !slot.fecha_hora_inicio) return '';
      const start = new Date(slot.fecha_hora_inicio);
      const end = slot.fecha_hora_fin ? new Date(slot.fecha_hora_fin) : null;
      if (Number.isNaN(start.getTime())) return '';
      const date = start.toLocaleDateString();
      const time = (d) => `${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`;
      if (!end || Number.isNaN(end.getTime())) return `${date} ${time(start)}`;
      return `${date} ${time(start)}-${time(end)}`;
    },

    validateSlotInput() {
      const fecha = (this.slotInput.fecha || '').trim();
      const horaInicio = (this.slotInput.horaInicio || '').trim();
      const horaFin = (this.slotInput.horaFin || '').trim();
      this.slotInputErrors = { fecha: null, horaInicio: null, horaFin: null, general: null };
      let ok = true;

      if (!fecha) {
        this.slotInputErrors.fecha = 'El día es obligatorio (formato AAAA-MM-DD)';
        ok = false;
      } else if (!this.isValidDateFormat(fecha)) {
        this.slotInputErrors.fecha = 'El día no tiene un formato válido (AAAA-MM-DD) o no existe en el calendario';
        ok = false;
      }

      if (!horaInicio) {
        this.slotInputErrors.horaInicio = 'La hora de inicio es obligatoria (formato HH:MM)';
        ok = false;
      } else if (!this.isValidTimeFormat(horaInicio)) {
        this.slotInputErrors.horaInicio = 'La hora de inicio no tiene un formato válido (HH:MM, 00:00-23:59)';
        ok = false;
      }

      if (!horaFin) {
        this.slotInputErrors.horaFin = 'La hora de fin es obligatoria (formato HH:MM)';
        ok = false;
      } else if (!this.isValidTimeFormat(horaFin)) {
        this.slotInputErrors.horaFin = 'La hora de fin no tiene un formato válido (HH:MM, 00:00-23:59)';
        ok = false;
      }

      if (!ok) return null;

      if (!this.isFutureDate(fecha)) {
        this.slotInputErrors.fecha = 'El día debe ser posterior a hoy';
        return null;
      }

      if (this.timeToMinutes(horaInicio) >= this.timeToMinutes(horaFin)) {
        this.slotInputErrors.general = 'La hora de fin debe ser posterior a la hora de inicio';
        return null;
      }

      const isoInicio = this.buildSlotISO(fecha, horaInicio);
      const isoFin = this.buildSlotISO(fecha, horaFin);
      if (!isoInicio || !isoFin) {
        this.slotInputErrors.general = 'El día o la hora no forman una fecha válida';
        return null;
      }

      const existing = this.slots || [];
      if (existing.some((s) => s.fecha_hora_inicio === isoInicio && s.fecha_hora_fin === isoFin)) {
        this.slotInputErrors.general = 'Esta franja ya ha sido añadida';
        return null;
      }
      if (existing.some((s) => this.slotsOverlap(isoInicio, isoFin, s.fecha_hora_inicio, s.fecha_hora_fin))) {
        this.slotInputErrors.general = 'Esta franja se solapa con otra ya añadida';
        return null;
      }

      return { fecha_hora_inicio: isoInicio, fecha_hora_fin: isoFin };
    },

    addSlot() {
      const slot = this.validateSlotInput();
      if (!slot) return false;
      if (!Array.isArray(this.slots)) this.slots = [];
      this.slots.push(slot);
      this.slotInput = { fecha: '', horaInicio: '', horaFin: '' };
      return true;
    },

    removeSlot(index) {
      if (Array.isArray(this.slots)) this.slots.splice(index, 1);
    },

    validate() {
      this.errors = {
        nombre: null,
        tematica_imparte: null,
        nivel_educativo_imparte: null,
        biografia: null,
        precio_hora: null,
        horarios: null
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
      } else if (String(this.formData.tematica_imparte || '').split(',').map((s) => s.trim()).filter(Boolean).length > 5) {
        this.errors.tematica_imparte = 'Se permite un máximo de 5 materias impartidas';
        isValid = false;
      }

      const trimmedNivel = (this.formData.nivel_educativo_imparte || '').trim();
      if (!trimmedNivel) {
        this.errors.nivel_educativo_imparte = 'El nivel educativo es obligatorio';
        isValid = false;
      } else if (trimmedNivel.length > 30) {
        this.errors.nivel_educativo_imparte = 'El nivel educativo no puede superar los 30 caracteres';
        isValid = false;
      }

      const trimmedBio = (this.formData.biografia || '').trim();
      if (trimmedBio.length > 100) {
        this.errors.biografia = 'La descripción no puede superar los 100 caracteres';
        isValid = false;
      }

      if (this.formData.precio_hora !== '' && this.formData.precio_hora !== null) {
        const num = Number(this.formData.precio_hora);
        if (isNaN(num) || num < 0) {
          this.errors.precio_hora = 'El precio por hora debe ser un número mayor o igual a 0';
          isValid = false;
        }
      }

      const pendingSlot = this.slotInput || { fecha: '', horaInicio: '', horaFin: '' };
      if ((pendingSlot.fecha || '').trim() || (pendingSlot.horaInicio || '').trim() || (pendingSlot.horaFin || '').trim()) {
        this.errors.horarios = 'Tienes una franja a medio rellenar: pulsa "Añadir franja" o vacía el día y las horas';
        isValid = false;
      }

      const slots = Array.isArray(this.slots) ? this.slots : [];
      for (const slot of slots) {
        const start = slot && slot.fecha_hora_inicio ? new Date(slot.fecha_hora_inicio).getTime() : NaN;
        const end = slot && slot.fecha_hora_fin ? new Date(slot.fecha_hora_fin).getTime() : NaN;
        if (!slot || Number.isNaN(start) || Number.isNaN(end) || start >= end) {
          this.errors.horarios = 'Hay una franja con fechas u horarios no válidos';
          isValid = false;
          break;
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

      const slots = Array.isArray(this.slots) ? this.slots : [];
      if (slots.length) {
        payload.horarios = slots.map((s) => ({
          fecha_hora_inicio: s.fecha_hora_inicio,
          fecha_hora_fin: s.fecha_hora_fin
        }));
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
      this.$emit('cancel');
    }
  }
};
</script>

<style scoped>
.teacher-form-card {
  max-width: 650px;
  margin: 0 auto;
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

.error-msg {
  color: #f56c6c;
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

.slots-hint {
  color: #718096;
  font-size: 0.85rem;
  margin: 0 0 10px 0;
}

.slot-input-row {
  display: grid;
  grid-template-columns: 1fr 1fr 1fr auto;
  gap: 8px;
  align-items: start;
}

.slots-list {
  list-style: none;
  padding: 0;
  margin: 12px 0 0 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.slot-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: #f7fafc;
  border: 1px solid #e2e8f0;
  border-radius: 6px;
  padding: 8px 12px;
}

.slots-empty {
  color: #718096;
  font-size: 0.85rem;
  margin: 10px 0 0 0;
}
</style>
