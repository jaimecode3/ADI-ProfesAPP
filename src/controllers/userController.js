const UserModel = require('../models/userModel');

const UserController = {
  getProfile(req, res) {
    try {
      const { id } = req.params;
      const user = UserModel.findById(id);

      if (!user) {
        return res.status(404).json({
          error: 'Usuario no encontrado'
        });
      }

      return res.status(200).json({
        usuario: UserModel.sanitizeUser(user)
      });
    } catch (err) {
      return res.status(500).json({
        error: 'Error al consultar el perfil de usuario'
      });
    }
  },

  updateProfile(req, res) {
    try {
      const { id } = req.params;
      const authenticatedUserId = req.user && req.user.id;

      if (String(authenticatedUserId) !== String(id)) {
        return res.status(403).json({
          error: 'No tienes permiso para modificar el perfil de otro usuario'
        });
      }

      const existingUser = UserModel.findById(id);
      if (!existingUser) {
        return res.status(404).json({
          error: 'Usuario no encontrado'
        });
      }

      const updated = UserModel.update(id, req.body);

      return res.status(200).json({
        message: 'Perfil actualizado exitosamente',
        usuario: UserModel.sanitizeUser(updated)
      });
    } catch (err) {
      return res.status(500).json({
        error: 'Error al actualizar el perfil de usuario'
      });
    }
  }
};

module.exports = UserController;
