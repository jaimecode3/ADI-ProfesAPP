function isValidEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return typeof email === 'string' && emailRegex.test(email.trim());
}

function validateRegister(req, res, next) {
  const { email, password, nombre } = req.body || {};

  if (!email || !isValidEmail(email)) {
    return res.status(400).json({
      error: 'Formato de email inválido o campo requerido'
    });
  }

  if (!password || typeof password !== 'string' || password.length < 6) {
    return res.status(400).json({
      error: 'La contraseña es obligatoria y debe tener al menos 6 caracteres'
    });
  }

  if (!nombre || typeof nombre !== 'string' || nombre.trim().length === 0) {
    return res.status(400).json({
      error: 'El campo nombre es obligatorio'
    });
  }

  next();
}

function validateLogin(req, res, next) {
  const { email, password } = req.body || {};

  if (!email || !isValidEmail(email)) {
    return res.status(400).json({
      error: 'Se requiere un email válido'
    });
  }

  if (!password || typeof password !== 'string') {
    return res.status(400).json({
      error: 'Se requiere la contraseña'
    });
  }

  next();
}

function validateProfileUpdate(req, res, next) {
  const { nombre } = req.body || {};

  if (nombre !== undefined && (typeof nombre !== 'string' || nombre.trim().length === 0)) {
    return res.status(400).json({
      error: 'El nombre no puede estar vacío'
    });
  }

  next();
}

module.exports = {
  validateRegister,
  validateLogin,
  validateProfileUpdate
};
