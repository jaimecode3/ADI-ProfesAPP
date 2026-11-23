const TeacherModel = require('../models/teacherModel');

const TeacherController = {
  getTeachers(req, res) {
    try {
      const { page, limit } = req.query;
      const result = TeacherModel.findAll({ page, limit });

      return res.status(200).json(result);
    } catch (err) {
      return res.status(500).json({
        error: 'Error al listar los profesores'
      });
    }
  },

  getTeacherById(req, res) {
    try {
      const { id } = req.params;
      const teacher = TeacherModel.findById(id);

      if (!teacher) {
        return res.status(404).json({
          error: 'Profesor no encontrado'
        });
      }

      return res.status(200).json({
        profesor: teacher
      });
    } catch (err) {
      return res.status(500).json({
        error: 'Error al consultar el detalle del profesor'
      });
    }
  },

  getTeacherAvailability(req, res) {
    try {
      const { id } = req.params;
      const teacher = TeacherModel.findById(id);

      if (!teacher) {
        return res.status(404).json({
          error: 'Profesor no encontrado'
        });
      }

      const horarios = TeacherModel.findAvailabilityByTeacherId(id);

      return res.status(200).json({
        horarios
      });
    } catch (err) {
      return res.status(500).json({
        error: 'Error al consultar los horarios del profesor'
      });
    }
  },

  searchTeachers(req, res) {
    try {
      const { nombre, nivel_educativo, materia, fecha_inicio, fecha_fin, page, limit } = req.query;

      const result = TeacherModel.search({
        nombre,
        nivel_educativo,
        materia,
        fecha_inicio,
        fecha_fin,
        page,
        limit
      });

      if (!result.profesores || result.profesores.length === 0) {
        return res.status(404).json({
          error: 'No se encontraron profesores con los criterios especificados'
        });
      }

      return res.status(200).json(result);
    } catch (err) {
      return res.status(500).json({
        error: 'Error al buscar profesores'
      });
    }
  },

  createTeacher(req, res) {
    try {
      const { nombre, apellido, biografia, nivel_educativo_imparte, tematica_imparte, areas_ensenanza, precio_hora, horarios } = req.body;

      const newTeacher = TeacherModel.create({
        nombre,
        apellido,
        biografia,
        nivel_educativo_imparte,
        tematica_imparte,
        areas_ensenanza,
        precio_hora,
        id_usuario: req.user.id
      });

      if (Array.isArray(horarios)) {
        for (const slot of horarios) {
          TeacherModel.addAvailability({
            id_profesor: newTeacher.id,
            fecha_hora_inicio: slot.fecha_hora_inicio,
            fecha_hora_fin: slot.fecha_hora_fin,
            disponible: slot.disponible !== undefined ? slot.disponible : true
          });
        }
      }

      return res.status(201).json({
        message: 'Profesor creado exitosamente',
        profesor: newTeacher
      });
    } catch (err) {
      return res.status(500).json({
        error: 'Error al crear el profesor'
      });
    }
  },

  updateTeacher(req, res) {
    try {
      const { id } = req.params;
      const existingTeacher = TeacherModel.findById(id);

      if (!existingTeacher) {
        return res.status(404).json({
          error: 'Profesor no encontrado'
        });
      }

      if (existingTeacher.id_usuario && String(existingTeacher.id_usuario) !== String(req.user.id)) {
        return res.status(403).json({
          error: 'No tienes permiso para editar este profesor porque pertenece a otro usuario'
        });
      }

      const updated = TeacherModel.update(id, req.body);

      if (Array.isArray(req.body.horarios)) {
        for (const slot of req.body.horarios) {
          TeacherModel.addAvailability({
            id_profesor: id,
            fecha_hora_inicio: slot.fecha_hora_inicio,
            fecha_hora_fin: slot.fecha_hora_fin,
            disponible: slot.disponible !== undefined ? slot.disponible : true
          });
        }
      }

      return res.status(200).json({
        message: 'Profesor actualizado exitosamente',
        profesor: updated
      });
    } catch (err) {
      return res.status(500).json({
        error: 'Error al actualizar el profesor'
      });
    }
  },

  deleteTeacher(req, res) {
    try {
      const { id } = req.params;
      const existingTeacher = TeacherModel.findById(id);

      if (!existingTeacher) {
        return res.status(404).json({
          error: 'Profesor no encontrado'
        });
      }

      if (existingTeacher.id_usuario && String(existingTeacher.id_usuario) !== String(req.user.id)) {
        return res.status(403).json({
          error: 'No tienes permiso para eliminar este profesor porque pertenece a otro usuario'
        });
      }

      TeacherModel.delete(id);

      return res.status(200).json({
        message: 'Profesor eliminado exitosamente'
      });
    } catch (err) {
      return res.status(500).json({
        error: 'Error al eliminar el profesor'
      });
    }
  }
};

module.exports = TeacherController;
