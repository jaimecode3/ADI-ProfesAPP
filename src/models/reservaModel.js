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
  },

  findByTeacherId(id_profesor) {
    const data = db.readData();
    return (data.reservas || []).filter(r => String(r.id_profesor) === String(id_profesor));
  },

  deleteById(id_reserva, id_usuario) {
    const data = db.readData();

    const reservaIndex = (data.reservas || []).findIndex(r => String(r.id) === String(id_reserva));
    if (reservaIndex === -1) {
      const err = new Error('Reserva no encontrada');
      err.status = 404;
      throw err;
    }

    const reserva = data.reservas[reservaIndex];

    if (String(reserva.id_usuario) !== String(id_usuario)) {
      const err = new Error('No autorizado para cancelar esta reserva');
      err.status = 403;
      throw err;
    }

    const slot = (data.disponibilidad || []).find(s => String(s.id) === String(reserva.id_disponibilidad));
    if (slot && new Date(slot.fecha_hora_inicio) < new Date()) {
      const err = new Error('No se puede cancelar una reserva pasada');
      err.status = 400;
      throw err;
    }

    data.reservas.splice(reservaIndex, 1);

    if (slot) slot.disponible = true;

    db.writeData(data);
    return reserva;
  }
};

module.exports = ReservaModel;
