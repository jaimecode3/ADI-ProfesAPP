const crypto = require('crypto');
const db = require('../config/db');

function formatTeacherSummary(teacher) {
  if (!teacher) return null;
  return {
    id: teacher.id,
    nombre: teacher.nombre,
    apellido: teacher.apellido || '',
    areas_ensenanza: teacher.areas_ensenanza || teacher.tematica_imparte || []
  };
}

function formatTeacherDetail(teacher) {
  if (!teacher) return null;
  return {
    id: teacher.id,
    nombre: teacher.nombre,
    apellido: teacher.apellido || '',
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

  create({ nombre, apellido = '', biografia = '', nivel_educativo_imparte = '', tematica_imparte = '', areas_ensenanza, precio_hora = 0 }) {
    const data = db.readData();
    if (!data.profesores) {
      data.profesores = [];
    }

    const assignedAreas = areas_ensenanza !== undefined ? areas_ensenanza : tematica_imparte;

    const newTeacher = {
      id: crypto.randomUUID(),
      nombre: typeof nombre === 'string' ? nombre.trim() : nombre,
      apellido: typeof apellido === 'string' ? apellido.trim() : apellido,
      biografia: typeof biografia === 'string' ? biografia.trim() : biografia,
      nivel_educativo_imparte: typeof nivel_educativo_imparte === 'string' ? nivel_educativo_imparte.trim() : nivel_educativo_imparte,
      tematica_imparte: typeof tematica_imparte === 'string' ? tematica_imparte.trim() : tematica_imparte,
      areas_ensenanza: assignedAreas,
      precio_hora: Number(precio_hora) || 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    data.profesores.push(newTeacher);
    db.writeData(data);

    return formatTeacherDetail(newTeacher);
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
  }
};

module.exports = TeacherModel;
