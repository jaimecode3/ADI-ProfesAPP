const crypto = require('crypto');
const db = require('../config/db');

function sanitizeUser(user) {
  if (!user) return null;
  const { password_hash, ...safeUser } = user;
  return safeUser;
}

const UserModel = {
  findAll() {
    const data = db.readData();
    return (data.usuarios || []).map(sanitizeUser);
  },

  findById(id) {
    const data = db.readData();
    const user = (data.usuarios || []).find(u => String(u.id) === String(id));
    return user || null;
  },

  findByEmail(email) {
    if (!email) return null;
    const data = db.readData();
    const normalized = email.trim().toLowerCase();
    const user = (data.usuarios || []).find(u => u.email && u.email.toLowerCase() === normalized);
    return user || null;
  },

  create({ email, password_hash, nombre, nivel_educativo = '', preferencias = '' }) {
    const data = db.readData();
    if (!data.usuarios) {
      data.usuarios = [];
    }

    const newUser = {
      id: crypto.randomUUID(),
      email: email.trim().toLowerCase(),
      password_hash,
      nombre: nombre.trim(),
      nivel_educativo: nivel_educativo.trim(),
      preferencias: typeof preferencias === 'string' ? preferencias.trim() : preferencias,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    data.usuarios.push(newUser);
    db.writeData(data);

    return newUser;
  },

  update(id, updateData) {
    const data = db.readData();
    if (!data.usuarios) {
      data.usuarios = [];
    }

    const index = data.usuarios.findIndex(u => String(u.id) === String(id));
    if (index === -1) {
      return null;
    }

    const existing = data.usuarios[index];
    const allowedFields = ['nombre', 'nivel_educativo', 'preferencias'];

    allowedFields.forEach(field => {
      if (updateData[field] !== undefined) {
        existing[field] = typeof updateData[field] === 'string'
          ? updateData[field].trim()
          : updateData[field];
      }
    });

    existing.updatedAt = new Date().toISOString();
    data.usuarios[index] = existing;
    db.writeData(data);

    return existing;
  },

  sanitizeUser
};

module.exports = UserModel;
