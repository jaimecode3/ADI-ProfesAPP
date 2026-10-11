const express = require('express');
const TeacherController = require('../controllers/teacherController');
const { getTeacherReservas } = require('../controllers/reservaController');
const authMiddleware = require('../middlewares/authMiddleware');
const {
  validateTeacherCreate,
  validateTeacherUpdate
} = require('../middlewares/validationMiddleware');

const router = express.Router();

// Endpoints públicos de lectura (no requieren autenticación JWT)
router.get('/', TeacherController.getTeachers);
router.get('/search', TeacherController.searchTeachers);
router.get('/:id', TeacherController.getTeacherById);
router.get('/:id/horarios', TeacherController.getTeacherAvailability);
router.get('/:id/reservas', getTeacherReservas);

// Endpoints de escritura (requieren autenticación JWT)
router.post('/', authMiddleware, validateTeacherCreate, TeacherController.createTeacher);
router.put('/:id', authMiddleware, validateTeacherUpdate, TeacherController.updateTeacher);
router.delete('/:id', authMiddleware, TeacherController.deleteTeacher);

module.exports = router;
