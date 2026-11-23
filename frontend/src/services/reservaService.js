import http from './http';

export const reservaService = {
  async list() {
    return await http.get('/reservas');
  },

  async create({ id_profesor, id_disponibilidad }) {
    return await http.post('/reservas', { id_profesor, id_disponibilidad });
  },

  async cancel(id) {
    return await http.delete(`/reservas/${id}`);
  }
};

export default reservaService;
