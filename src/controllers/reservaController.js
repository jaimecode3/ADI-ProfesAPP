const ReservaModel = require('../models/reservaModel');

function createReserva(req, res) {
  const { id_profesor, id_disponibilidad } = req.body;
  const id_usuario = req.user.id;

  if (!id_profesor || !id_disponibilidad) {
    return res.status(400).json({ error: 'id_profesor e id_disponibilidad son obligatorios' });
  }

  try {
    const reserva = ReservaModel.create({ id_usuario, id_profesor, id_disponibilidad });
    return res.status(201).json(reserva);
  } catch (err) {
    return res.status(err.status || 500).json({ error: err.message });
  }
}

function getUserReservas(req, res) {
  const id_usuario = req.user.id;
  const reservas = ReservaModel.findByUserId(id_usuario);
  return res.status(200).json(reservas);
}

function deleteReserva(req, res) {
  const id = req.params.id;
  const id_usuario = req.user.id;

  try {
    const reserva = ReservaModel.deleteById(id, id_usuario);
    return res.status(200).json(reserva);
  } catch (err) {
    return res.status(err.status || 500).json({ error: err.message });
  }
}

function getTeacherReservas(req, res) {
  const { id } = req.params;
  const reservas = ReservaModel.findByTeacherId(id);
  return res.status(200).json(reservas);
}

module.exports = { createReserva, getUserReservas, deleteReserva, getTeacherReservas };
