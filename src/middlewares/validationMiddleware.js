function isValidEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return typeof email === 'string' && emailRegex.test(email.trim());
}

function validateRegister(req, res, next) {
  const { email, password, nombre } = req.body || {};

  if (!email || !isValidEmail(email)) {
    return res.status(400).json({
      error: 'Formato de email inválido o campo requerido'
    });
  }

  if (!password || typeof password !== 'string' || password.length < 6) {
    return res.status(400).json({
      error: 'La contraseña es obligatoria y debe tener al menos 6 caracteres'
    });
  }

  if (!nombre || typeof nombre !== 'string' || nombre.trim().length === 0) {
    return res.status(400).json({
      error: 'El campo nombre es obligatorio'
    });
  }

  next();
}

function validateLogin(req, res, next) {
  const { email, password } = req.body || {};

  if (!email || !isValidEmail(email)) {
    return res.status(400).json({
      error: 'Se requiere un email válido'
    });
  }

  if (!password || typeof password !== 'string') {
    return res.status(400).json({
      error: 'Se requiere la contraseña'
    });
  }

  next();
}

function validateProfileUpdate(req, res, next) {
  const { nombre } = req.body || {};

  if (nombre !== undefined && (typeof nombre !== 'string' || nombre.trim().length === 0)) {
    return res.status(400).json({
      error: 'El nombre no puede estar vacío'
    });
  }

  next();
}

function countMaterias(tematica) {
  if (typeof tematica !== 'string') return 0;
  return tematica.split(',').map((s) => s.trim()).filter(Boolean).length;
}

function validateTeacherCreate(req, res, next) {
  const { nombre, tematica_imparte, areas_ensenanza, nivel_educativo_imparte, biografia, precio_hora, horarios } = req.body || {};

  if (!nombre || typeof nombre !== 'string' || nombre.trim().length === 0) {
    return res.status(400).json({
      error: 'El campo nombre es obligatorio'
    });
  }

  const hasTematica = typeof tematica_imparte === 'string' && tematica_imparte.trim().length > 0;
  const hasAreas = Array.isArray(areas_ensenanza) && areas_ensenanza.length > 0;
  if (!hasTematica && !hasAreas) {
    return res.status(400).json({
      error: 'El área o temática de enseñanza es obligatoria'
    });
  }

  if (hasTematica && countMaterias(tematica_imparte) > 5) {
    return res.status(400).json({
      error: 'Se permite un máximo de 5 materias impartidas'
    });
  }

  if (hasAreas && areas_ensenanza.length > 5) {
    return res.status(400).json({
      error: 'Se permite un máximo de 5 materias impartidas'
    });
  }

  if (nivel_educativo_imparte !== undefined && String(nivel_educativo_imparte).trim().length > 30) {
    return res.status(400).json({
      error: 'El nivel educativo no puede superar los 30 caracteres'
    });
  }

  if (biografia !== undefined && String(biografia).trim().length > 100) {
    return res.status(400).json({
      error: 'La descripción no puede superar los 100 caracteres'
    });
  }

  if (precio_hora !== undefined && (isNaN(Number(precio_hora)) || Number(precio_hora) < 0)) {
    return res.status(400).json({
      error: 'El precio por hora debe ser un número válido mayor o igual a 0'
    });
  }

  if (horarios !== undefined) {
    if (!Array.isArray(horarios)) {
      return res.status(400).json({
        error: 'El campo horarios debe ser una lista de franjas horarias'
      });
    }

    for (const slot of horarios) {
      if (!slot.fecha_hora_inicio || !slot.fecha_hora_fin) {
        return res.status(400).json({
          error: 'Cada franja horaria debe incluir fecha_hora_inicio y fecha_hora_fin'
        });
      }
      const start = new Date(slot.fecha_hora_inicio).getTime();
      const end = new Date(slot.fecha_hora_fin).getTime();
      if (isNaN(start) || isNaN(end) || start >= end) {
        return res.status(400).json({
          error: 'Las fechas u horarios proporcionados no son válidos'
        });
      }
    }
  }

  next();
}

function validateTeacherUpdate(req, res, next) {
  const { nombre, tematica_imparte, areas_ensenanza, nivel_educativo_imparte, biografia, precio_hora, horarios } = req.body || {};

  if (nombre !== undefined && (typeof nombre !== 'string' || nombre.trim().length === 0)) {
    return res.status(400).json({
      error: 'El nombre no puede estar vacío'
    });
  }

  if (tematica_imparte !== undefined && (typeof tematica_imparte !== 'string' || tematica_imparte.trim().length === 0)) {
    return res.status(400).json({
      error: 'La temática de enseñanza no puede estar vacía'
    });
  }

  if (areas_ensenanza !== undefined && (!Array.isArray(areas_ensenanza) || areas_ensenanza.length === 0)) {
    return res.status(400).json({
      error: 'Las áreas de enseñanza no pueden estar vacías'
    });
  }

  if (typeof tematica_imparte === 'string' && tematica_imparte.trim().length > 0 && countMaterias(tematica_imparte) > 5) {
    return res.status(400).json({
      error: 'Se permite un máximo de 5 materias impartidas'
    });
  }

  if (Array.isArray(areas_ensenanza) && areas_ensenanza.length > 5) {
    return res.status(400).json({
      error: 'Se permite un máximo de 5 materias impartidas'
    });
  }

  if (nivel_educativo_imparte !== undefined && String(nivel_educativo_imparte).trim().length > 30) {
    return res.status(400).json({
      error: 'El nivel educativo no puede superar los 30 caracteres'
    });
  }

  if (biografia !== undefined && String(biografia).trim().length > 100) {
    return res.status(400).json({
      error: 'La descripción no puede superar los 100 caracteres'
    });
  }

  if (precio_hora !== undefined && (isNaN(Number(precio_hora)) || Number(precio_hora) < 0)) {
    return res.status(400).json({
      error: 'El precio por hora debe ser un número válido mayor o igual a 0'
    });
  }

  if (horarios !== undefined) {
    if (!Array.isArray(horarios)) {
      return res.status(400).json({
        error: 'El campo horarios debe ser una lista de franjas horarias'
      });
    }

    for (const slot of horarios) {
      if (!slot.fecha_hora_inicio || !slot.fecha_hora_fin) {
        return res.status(400).json({
          error: 'Cada franja horaria debe incluir fecha_hora_inicio y fecha_hora_fin'
        });
      }
      const start = new Date(slot.fecha_hora_inicio).getTime();
      const end = new Date(slot.fecha_hora_fin).getTime();
      if (isNaN(start) || isNaN(end) || start >= end) {
        return res.status(400).json({
          error: 'Las fechas u horarios proporcionados no son válidos'
        });
      }
    }
  }

  next();
}

module.exports = {
  validateRegister,
  validateLogin,
  validateProfileUpdate,
  validateTeacherCreate,
  validateTeacherUpdate
};
