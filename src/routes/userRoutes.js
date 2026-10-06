const express = require('express');
const router = express.Router();
const UserController = require('../controllers/userController');
const authMiddleware = require('../middlewares/authMiddleware');
const { validateProfileUpdate } = require('../middlewares/validationMiddleware');

router.get('/:id', UserController.getProfile);
router.put('/:id', authMiddleware, validateProfileUpdate, UserController.updateProfile);

module.exports = router;
