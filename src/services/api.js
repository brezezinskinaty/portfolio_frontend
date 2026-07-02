import axios from 'axios';

// Em desenvolvimento local (npm start), cai no localhost:8080.
// Em produção no Render, use a variável de ambiente REACT_APP_API_URL
// (CRA exige o prefixo REACT_APP_; NÃO é import.meta.env, isso é sintaxe do Vite).
const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:8080',
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' },
});

// ── Usuarios ──────────────────────────────────────────────
export const usuarioService = {
  listar: () => api.get('/usuarios'),
  buscar: (id) => api.get(`/usuarios/${id}`),
  criar: (data) => api.post('/usuarios', data),
  atualizar: (id, data) => api.put(`/usuarios/${id}`, data),
  deletar: (id) => api.delete(`/usuarios/${id}`),
};

// ── Habilidades ───────────────────────────────────────────
export const habilidadeService = {
  listar: () => api.get('/habilidades'),
  buscar: (id) => api.get(`/habilidades/${id}`),
  criar: (data) => api.post('/habilidades', data),
  atualizar: (id, data) => api.put(`/habilidades/${id}`, data),
  deletar: (id) => api.delete(`/habilidades/${id}`),
};

// ── Portfolios ────────────────────────────────────────────
export const portfolioService = {
  listar: () => api.get('/portfolios'),
  buscar: (id) => api.get(`/portfolios/${id}`),
  criar: (data) => api.post('/portfolios', data),
  atualizar: (id, data) => api.put(`/portfolios/${id}`, data),
  deletar: (id) => api.delete(`/portfolios/${id}`),
};

// ── Projetos ──────────────────────────────────────────────
export const projetoService = {
  listar: () => api.get('/projetos'),
  buscar: (id) => api.get(`/projetos/${id}`),
  criar: (data) => api.post('/projetos', data),
  atualizar: (id, data) => api.put(`/projetos/${id}`, data),
  deletar: (id) => api.delete(`/projetos/${id}`),
};

// ── Experiencias ──────────────────────────────────────────
export const experienciaService = {
  listar: () => api.get('/experiencias'),
  buscar: (id) => api.get(`/experiencias/${id}`),
  criar: (data) => api.post('/experiencias', data),
  atualizar: (id, data) => api.put(`/experiencias/${id}`, data),
  deletar: (id) => api.delete(`/experiencias/${id}`),
};

// ── Formacoes ─────────────────────────────────────────────
export const formacaoService = {
  listar: () => api.get('/formacoes'),
  buscar: (id) => api.get(`/formacoes/${id}`),
  criar: (data) => api.post('/formacoes', data),
  atualizar: (id, data) => api.put(`/formacoes/${id}`, data),
  deletar: (id) => api.delete(`/formacoes/${id}`),
};

export default api;
