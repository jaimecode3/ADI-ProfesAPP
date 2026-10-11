const express = require('express');
const router = express.Router();
const authMiddleware = require('../middlewares/authMiddleware');
const { createReserva, getUserReservas, deleteReserva } = require('../controllers/reservaController');

router.post('/', authMiddleware, createReserva);
router.get('/', authMiddleware, getUserReservas);
router.delete('/:id', authMiddleware, deleteReserva);

module.exports = router;
