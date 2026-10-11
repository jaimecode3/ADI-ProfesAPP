const crypto = require('crypto');
const db = require('../config/db');

const ReservaModel = {
  create({ id_usuario, id_profesor, id_disponibilidad }) {
    const data = db.readData();

    const slots = data.disponibilidad || [];
    const slotIndex = slots.findIndex(s => String(s.id) === String(id_disponibilidad));

    if (slotIndex === -1) {
      const err = new Error('Slot de disponibilidad no encontrado');
      err.status = 404;
      throw err;
    }

    if (slots[slotIndex].disponible !== true) {
      const err = new Error('El slot seleccionado no está disponible');
      err.status = 400;
      throw err;
    }

    const newReserva = {
      id: crypto.randomUUID(),
      id_usuario: String(id_usuario),
      id_profesor: String(id_profesor),
      id_disponibilidad: String(id_disponibilidad),
      estado: 'pendiente',
      createdAt: new Date().toISOString()
    };

    if (!data.reservas) data.reservas = [];
    data.reservas.push(newReserva);

    data.disponibilidad[slotIndex].disponible = false;

    db.writeData(data);
    return newReserva;
  },

  findByUserId(id_usuario) {
    const data = db.readData();
    return (data.reservas || []).filter(r => String(r.id_usuario) === String(id_usuario));
  }
};

module.exports = ReservaModel;
