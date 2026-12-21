const crypto = require('crypto');
const db = require('../config/db');

function formatTeacherSummary(teacher) {
  if (!teacher) return null;
  return {
    id: teacher.id,
    nombre: teacher.nombre,
    apellido: teacher.apellido || '',
    id_usuario: teacher.id_usuario || null,
    nivel_educativo: teacher.nivel_educativo_imparte || '',
    nivel_educativo_imparte: teacher.nivel_educativo_imparte || '',
    areas_ensenanza: teacher.areas_ensenanza || teacher.tematica_imparte || []
  };
}

function formatTeacherDetail(teacher) {
  if (!teacher) return null;
  return {
    id: teacher.id,
    nombre: teacher.nombre,
    apellido: teacher.apellido || '',
    id_usuario: teacher.id_usuario || null,
    biografia: teacher.biografia || '',
    nivel_educativo_imparte: teacher.nivel_educativo_imparte || '',
    tematica_imparte: teacher.tematica_imparte || '',
    areas_ensenanza: teacher.areas_ensenanza || teacher.tematica_imparte || [],
    precio_hora: teacher.precio_hora !== undefined ? teacher.precio_hora : 0,
    createdAt: teacher.createdAt,
    updatedAt: teacher.updatedAt
  };
}

const TeacherModel = {
  findAll({ page = 1, limit = 10 } = {}) {
    const data = db.readData();
    const teachers = data.profesores || [];

    const parsedPage = Math.max(1, parseInt(page, 10) || 1);
    const parsedLimit = Math.max(1, Math.min(50, parseInt(limit, 10) || 10));

    const total = teachers.length;
    const totalPages = total > 0 ? Math.ceil(total / parsedLimit) : 0;
    const offset = (parsedPage - 1) * parsedLimit;

    const paginatedTeachers = teachers
      .slice(offset, offset + parsedLimit)
      .map(formatTeacherSummary);

    return {
      total,
      page: parsedPage,
      limit: parsedLimit,
      totalPages,
      profesores: paginatedTeachers
    };
  },

  findById(id) {
    if (!id) return null;
    const data = db.readData();
    const teacher = (data.profesores || []).find(p => String(p.id) === String(id));
    return teacher ? formatTeacherDetail(teacher) : null;
  },

  search({ nombre, nivel_educativo, materia, fecha_inicio, fecha_fin, page = 1, limit = 10 } = {}) {
    const data = db.readData();
    let teachers = data.profesores || [];

    if (nombre) {
      const q = String(nombre).toLowerCase().trim();
      teachers = teachers.filter(t =>
        (t.nombre && t.nombre.toLowerCase().includes(q)) ||
        (t.apellido && t.apellido.toLowerCase().includes(q))
      );
    }

    if (nivel_educativo) {
      const q = String(nivel_educativo).toLowerCase().trim();
      teachers = teachers.filter(t =>
        t.nivel_educativo_imparte && t.nivel_educativo_imparte.toLowerCase().includes(q)
      );
    }

    if (materia) {
      const q = String(materia).toLowerCase().trim();
      teachers = teachers.filter(t => {
        const tematicaMatch = t.tematica_imparte && t.tematica_imparte.toLowerCase().includes(q);
        const areasMatch = Array.isArray(t.areas_ensenanza) && t.areas_ensenanza.some(a => String(a).toLowerCase().includes(q));
        return tematicaMatch || areasMatch;
      });
    }

    if (fecha_inicio || fecha_fin) {
      const slots = data.disponibilidad || [];
      const startTime = fecha_inicio ? new Date(fecha_inicio).getTime() : -Infinity;
      const endTime = fecha_fin ? new Date(fecha_fin).getTime() : Infinity;

      const availableTeacherIds = new Set(
        slots
          .filter(slot => {
            if (!slot.disponible) return false;
            const slotStart = new Date(slot.fecha_hora_inicio).getTime();
            const slotEnd = new Date(slot.fecha_hora_fin).getTime();
            return slotStart >= startTime && slotEnd <= endTime;
          })
          .map(slot => String(slot.id_profesor))
      );

      teachers = teachers.filter(t => availableTeacherIds.has(String(t.id)));
    }

    const parsedPage = Math.max(1, parseInt(page, 10) || 1);
    const parsedLimit = Math.max(1, Math.min(50, parseInt(limit, 10) || 10));

    const total = teachers.length;
    const totalPages = total > 0 ? Math.ceil(total / parsedLimit) : 0;
    const offset = (parsedPage - 1) * parsedLimit;

    const paginatedTeachers = teachers
      .slice(offset, offset + parsedLimit)
      .map(formatTeacherSummary);

    return {
      total,
      page: parsedPage,
      limit: parsedLimit,
      totalPages,
      profesores: paginatedTeachers
    };
  },

  findAvailabilityByTeacherId(teacherId) {
    if (!teacherId) return [];
    const data = db.readData();
    const slots = data.disponibilidad || [];

    return slots
      .filter(slot => String(slot.id_profesor) === String(teacherId) && slot.disponible === true)
      .map(slot => ({
        id: slot.id,
        id_profesor: slot.id_profesor,
        fecha_hora_inicio: slot.fecha_hora_inicio,
        fecha_hora_fin: slot.fecha_hora_fin,
        disponible: slot.disponible
      }));
  },

  create({ nombre, apellido = '', biografia = '', nivel_educativo_imparte = '', tematica_imparte = '', areas_ensenanza, precio_hora = 0, id_usuario = null }) {
    const data = db.readData();
    if (!data.profesores) {
      data.profesores = [];
    }

    const assignedAreas = areas_ensenanza !== undefined ? areas_ensenanza : (tematica_imparte ? [tematica_imparte] : []);

    const newTeacher = {
      id: crypto.randomUUID(),
      id_usuario: id_usuario || null,
      nombre: typeof nombre === 'string' ? nombre.trim() : nombre,
      apellido: typeof apellido === 'string' ? apellido.trim() : apellido,
      biografia: typeof biografia === 'string' ? biografia.trim() : biografia,
      nivel_educativo_imparte: typeof nivel_educativo_imparte === 'string' ? nivel_educativo_imparte.trim() : nivel_educativo_imparte,
      tematica_imparte: typeof tematica_imparte === 'string' ? tematica_imparte.trim() : (Array.isArray(areas_ensenanza) ? areas_ensenanza.join(', ') : ''),
      areas_ensenanza: assignedAreas,
      precio_hora: Number(precio_hora) || 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    data.profesores.push(newTeacher);
    db.writeData(data);

    return formatTeacherDetail(newTeacher);
  },

  update(id, fields = {}) {
    if (!id) return null;
    const data = db.readData();
    const index = (data.profesores || []).findIndex(p => String(p.id) === String(id));
    if (index === -1) return null;

    const teacher = data.profesores[index];

    if (fields.nombre !== undefined) teacher.nombre = typeof fields.nombre === 'string' ? fields.nombre.trim() : fields.nombre;
    if (fields.apellido !== undefined) teacher.apellido = typeof fields.apellido === 'string' ? fields.apellido.trim() : fields.apellido;
    if (fields.biografia !== undefined) teacher.biografia = typeof fields.biografia === 'string' ? fields.biografia.trim() : fields.biografia;
    if (fields.nivel_educativo_imparte !== undefined) teacher.nivel_educativo_imparte = typeof fields.nivel_educativo_imparte === 'string' ? fields.nivel_educativo_imparte.trim() : fields.nivel_educativo_imparte;
    if (fields.tematica_imparte !== undefined) teacher.tematica_imparte = typeof fields.tematica_imparte === 'string' ? fields.tematica_imparte.trim() : fields.tematica_imparte;
    if (fields.areas_ensenanza !== undefined) teacher.areas_ensenanza = fields.areas_ensenanza;
    if (fields.precio_hora !== undefined) teacher.precio_hora = Number(fields.precio_hora) || 0;
    teacher.updatedAt = new Date().toISOString();

    data.profesores[index] = teacher;
    db.writeData(data);

    return formatTeacherDetail(teacher);
  },

  addAvailability({ id_profesor, fecha_hora_inicio, fecha_hora_fin, disponible = true }) {
    const data = db.readData();
    if (!data.disponibilidad) {
      data.disponibilidad = [];
    }

    const newSlot = {
      id: crypto.randomUUID(),
      id_profesor,
      fecha_hora_inicio,
      fecha_hora_fin,
      disponible: Boolean(disponible)
    };

    data.disponibilidad.push(newSlot);
    db.writeData(data);

    return newSlot;
  },

  // Reemplaza las franjas DISPONIBLES del profesor por las nuevas.
  // Las ya reservadas (disponible=false, vinculadas a una reserva) se conservan.
  replaceAvailability(idProfesor, slots = []) {
    const data = db.readData();
    if (!data.disponibilidad) {
      data.disponibilidad = [];
    }

    data.disponibilidad = data.disponibilidad.filter(
      (slot) => !(String(slot.id_profesor) === String(idProfesor) && slot.disponible === true)
    );

    const created = slots.map((slot) => {
      const newSlot = {
        id: crypto.randomUUID(),
        id_profesor: idProfesor,
        fecha_hora_inicio: slot.fecha_hora_inicio,
        fecha_hora_fin: slot.fecha_hora_fin,
        disponible: slot.disponible !== undefined ? Boolean(slot.disponible) : true
      };
      data.disponibilidad.push(newSlot);
      return newSlot;
    });

    db.writeData(data);
    return created;
  },

  delete(id) {
    if (!id) return false;
    const data = db.readData();
    const initialTeachersCount = (data.profesores || []).length;
    data.profesores = (data.profesores || []).filter(p => String(p.id) !== String(id));

    if (data.profesores.length === initialTeachersCount) {
      return false;
    }

    if (data.disponibilidad) {
      data.disponibilidad = data.disponibilidad.filter(slot => String(slot.id_profesor) !== String(id));
    }

    db.writeData(data);
    return true;
  }
};

module.exports = TeacherModel;
