import http from './http';

export const teacherService = {
  async list({ page = 1, limit = 10 } = {}) {
    return await http.get('/profesores', {
      params: { page, limit }
    });
  },

  async search({ nombre, nivel_educativo, materia, fecha_inicio, fecha_fin, page, limit } = {}) {
    try {
      const params = {};
      if (nombre) params.nombre = nombre;
      if (nivel_educativo) params.nivel_educativo = nivel_educativo;
      if (materia) params.materia = materia;
      if (fecha_inicio) params.fecha_inicio = fecha_inicio;
      if (fecha_fin) params.fecha_fin = fecha_fin;
      if (page) params.page = page;
      if (limit) params.limit = limit;

      return await http.get('/profesores/search', { params });
    } catch (error) {
      if (error && error.status === 404) {
        return {
          profesores: [],
          total: 0
        };
      }
      throw error;
    }
  },

  async get(id) {
    return await http.get(`/profesores/${id}`);
  },

  async getSlots(id) {
    const res = await http.get(`/profesores/${id}/horarios`);
    if (Array.isArray(res)) return res;
    return res.horarios || res.slots || [];
  },

  async create(data) {
    return await http.post('/profesores', data);
  },

  async update(id, data) {
    return await http.put(`/profesores/${id}`, data);
  },

  async remove(id) {
    return await http.delete(`/profesores/${id}`);
  }
};

export default teacherService;
