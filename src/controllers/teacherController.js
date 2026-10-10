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
  }
};

module.exports = TeacherController;
