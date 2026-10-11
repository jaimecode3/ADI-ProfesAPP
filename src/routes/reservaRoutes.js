const express = require('express');
const router = express.Router();
const authMiddleware = require('../middlewares/authMiddleware');
const { createReserva, getUserReservas } = require('../controllers/reservaController');

router.post('/', authMiddleware, createReserva);
router.get('/', authMiddleware, getUserReservas);

module.exports = router;
