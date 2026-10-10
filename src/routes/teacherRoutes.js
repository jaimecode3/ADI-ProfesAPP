const express = require('express');
const TeacherController = require('../controllers/teacherController');

const router = express.Router();

// Endpoints públicos de lectura (no requieren autenticación JWT)
router.get('/', TeacherController.getTeachers);
router.get('/search', TeacherController.searchTeachers);
router.get('/:id', TeacherController.getTeacherById);
router.get('/:id/horarios', TeacherController.getTeacherAvailability);

module.exports = router;
