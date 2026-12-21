export const TEACHER_NIVELES = ['Primaria', 'Secundaria', 'Bachillerato', 'Universidad'];
export const MAX_HORARIOS = 5;

function filaCompleta(f) {
  return Boolean(f && f.fecha && f.hora_inicio && f.hora_fin);
}

function filaVacia(f) {
  return !f || (!f.fecha && !f.hora_inicio && !f.hora_fin);
}

// ISO (con Z o sin ella) -> partes en hora LOCAL, igual que se muestra en el detalle
function partesLocales(iso) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return { fecha: '', hora: '' };
  const pad = (n) => String(n).padStart(2, '0');
  return {
    fecha: `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`,
    hora: `${pad(d.getHours())}:${pad(d.getMinutes())}`,
  };
}

export function validateTeacherForm(data = {}) {
  const errors = {
    nombre: null,
    tematica_imparte: null,
    nivel_educativo_imparte: null,
    biografia: null,
    precio_hora: null,
    horarios: null,
  };
  let valid = true;

  const nombre = (data.nombre || '').trim();
  if (!nombre) {
    errors.nombre = 'El campo nombre es obligatorio';
    valid = false;
  } else if (nombre.length > 100) {
    errors.nombre = 'El nombre no puede superar los 100 caracteres';
    valid = false;
  }

  const tematica = (data.tematica_imparte || '').trim();
  if (!tematica) {
    errors.tematica_imparte = 'El área o temática de enseñanza es obligatoria';
    valid = false;
  } else if (
    String(data.tematica_imparte || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean).length > 5
  ) {
    errors.tematica_imparte = 'Se permite un máximo de 5 materias impartidas';
    valid = false;
  }

  const nivel = (data.nivel_educativo_imparte || '').trim();
  if (!nivel) {
    errors.nivel_educativo_imparte = 'El nivel educativo es obligatorio';
    valid = false;
  } else if (nivel.length > 30) {
    errors.nivel_educativo_imparte = 'El nivel educativo no puede superar los 30 caracteres';
    valid = false;
  }

  if ((data.biografia || '').trim().length > 100) {
    errors.biografia = 'La descripción no puede superar los 100 caracteres';
    valid = false;
  }

  if (data.precio_hora !== '' && data.precio_hora !== null && data.precio_hora !== undefined) {
    const num = Number(data.precio_hora);
    if (Number.isNaN(num) || num < 0) {
      errors.precio_hora = 'El precio por hora debe ser un número mayor o igual a 0';
      valid = false;
    }
  }

  // Horarios disponibles (máx. 5): opcionales, pero una fila empezada debe
  // completarse (fecha + hora inicio + hora fin) y la fin debe ser posterior.
  const horarios = Array.isArray(data.horarios) ? data.horarios : [];
  if (horarios.length > MAX_HORARIOS) {
    errors.horarios = `Se permite un máximo de ${MAX_HORARIOS} horarios`;
    valid = false;
  } else {
    for (const f of horarios) {
      if (filaVacia(f)) continue;
      if (!filaCompleta(f)) {
        errors.horarios = 'Completa la fecha, la hora de inicio y la hora de fin de cada horario';
        valid = false;
        break;
      }
      if (`${f.fecha}T${f.hora_fin}` <= `${f.fecha}T${f.hora_inicio}`) {
        errors.horarios = 'La hora de fin debe ser posterior a la hora de inicio';
        valid = false;
        break;
      }
    }
  }

  return { valid, errors };
}

export function teacherToFormData(teacher = {}) {
  let materias = teacher.tematica_imparte || '';
  if (!materias && Array.isArray(teacher.areas_ensenanza)) {
    materias = teacher.areas_ensenanza.join(', ');
  }
  return {
    nombre: teacher.nombre || '',
    apellido: teacher.apellido || '',
    tematica_imparte: materias,
    nivel_educativo_imparte: teacher.nivel_educativo_imparte || teacher.nivel_educativo || '',
    precio_hora: teacher.precio_hora !== undefined && teacher.precio_hora !== null ? String(teacher.precio_hora) : '',
    biografia: teacher.biografia || teacher.descripcion || '',
    horarios: (Array.isArray(teacher.horarios) ? teacher.horarios : []).map((s) => {
      const ini = partesLocales(s.fecha_hora_inicio);
      const fin = partesLocales(s.fecha_hora_fin);
      return { fecha: ini.fecha, hora_inicio: ini.hora, hora_fin: fin.hora };
    }),
  };
}

export function formDataToPayload(formData = {}) {
  const materias = String(formData.tematica_imparte || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  const payload = {
    nombre: (formData.nombre || '').trim(),
    apellido: (formData.apellido || '').trim(),
    tematica_imparte: (formData.tematica_imparte || '').trim(),
    areas_ensenanza: materias,
    materias,
    nivel_educativo_imparte: (formData.nivel_educativo_imparte || '').trim(),
    biografia: (formData.biografia || '').trim(),
  };
  if (formData.precio_hora !== '' && formData.precio_hora !== null && formData.precio_hora !== undefined) {
    payload.precio_hora = Number(formData.precio_hora);
  }
  if (Array.isArray(formData.horarios)) {
    // Al editar, [] significa "sin franjas disponibles" (limpia las anteriores):
    // el backend reemplaza las disponibles cuando viene el array, aunque sea vacío.
    payload.horarios = formData.horarios.filter(filaCompleta).map((f) => ({
      fecha_hora_inicio: `${f.fecha}T${f.hora_inicio}:00`,
      fecha_hora_fin: `${f.fecha}T${f.hora_fin}:00`,
    }));
  }
  return payload;
}
