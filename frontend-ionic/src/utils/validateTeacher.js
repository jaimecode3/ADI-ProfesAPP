export const TEACHER_NIVELES = ['Primaria', 'Secundaria', 'Bachillerato', 'Universidad'];

export function validateTeacherForm(data = {}) {
  const errors = {
    nombre: null,
    tematica_imparte: null,
    nivel_educativo_imparte: null,
    biografia: null,
    precio_hora: null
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
  } else if (String(data.tematica_imparte || '').split(',').map((s) => s.trim()).filter(Boolean).length > 5) {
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
    biografia: teacher.biografia || teacher.descripcion || ''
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
    biografia: (formData.biografia || '').trim()
  };
  if (formData.precio_hora !== '' && formData.precio_hora !== null && formData.precio_hora !== undefined) {
    payload.precio_hora = Number(formData.precio_hora);
  }
  return payload;
}
