const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const UserModel = require('../models/userModel');
require('dotenv').config();

const JWT_SECRET = process.env.JWT_SECRET || 'super_secret_jwt_key_adi_practica1';

const AuthController = {
  async register(req, res) {
    try {
      const { email, password, nombre, nivel_educativo, preferencias } = req.body;

      const existingUser = UserModel.findByEmail(email);
      if (existingUser) {
        return res.status(400).json({
          error: 'El correo electrónico ya está registrado'
        });
      }

      const saltRounds = 10;
      const password_hash = await bcrypt.hash(password, saltRounds);

      const newUser = UserModel.create({
        email,
        password_hash,
        nombre,
        nivel_educativo,
        preferencias
      });

      return res.status(201).json({
        message: 'Usuario registrado exitosamente',
        usuario: UserModel.sanitizeUser(newUser)
      });
    } catch (err) {
      return res.status(500).json({
        error: 'Error interno al registrar el usuario'
      });
    }
  },

  async login(req, res) {
    try {
      const { email, password } = req.body;

      const user = UserModel.findByEmail(email);
      if (!user) {
        return res.status(401).json({
          error: 'Credenciales inválidas'
        });
      }

      const isMatch = await bcrypt.compare(password, user.password_hash);
      if (!isMatch) {
        return res.status(401).json({
          error: 'Credenciales inválidas'
        });
      }

      const token = jwt.sign(
        { id: user.id, email: user.email },
        JWT_SECRET,
        { expiresIn: '24h' }
      );

      return res.status(200).json({
        message: 'Inicio de sesión exitoso',
        token,
        usuario: UserModel.sanitizeUser(user)
      });
    } catch (err) {
      return res.status(500).json({
        error: 'Error interno en inicio de sesión'
      });
    }
  }
};

module.exports = AuthController;
