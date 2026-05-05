import axios from 'axios';
const BASE = process.env.REACT_APP_API_URL || 'https://etharaaia.up.railway.app/api';
const api = axios.create({ baseURL: BASE });
api.interceptors.request.use(cfg => {
  const token = localStorage.getItem('pf_token');
  if (token) cfg.headers.Authorization = `Bearer ${token}`;
  return cfg;
});
api.interceptors.response.use(
  res => res,
  err => {
    if (err.response?.status === 401) {
      localStorage.removeItem('pf_token');
      localStorage.removeItem('pf_user');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);
export const authAPI = {
  register: data        => api.post('/auth/register', data),
  login:    data        => api.post('/auth/login', data),
  me:       ()          => api.get('/auth/me'),
  update:   data        => api.put('/auth/me', data),
  users:    ()          => api.get('/auth/users'),
};
export const projectAPI = {
  list:         ()              => api.get('/projects'),
  get:          id              => api.get(`/projects/${id}`),
  create:       data            => api.post('/projects', data),
  update:       (id, data)      => api.put(`/projects/${id}`, data),
  remove:       id              => api.delete(`/projects/${id}`),
  addMember:    (id, data)      => api.post(`/projects/${id}/members`, data),
  removeMember: (id, userId)    => api.delete(`/projects/${id}/members/${userId}`),
  changeMemberRole: (id, userId, role) => api.patch(`/projects/${id}/members/${userId}/role`, { role }),
};
export const taskAPI = {
  byProject:     (pId, params)         => api.get(`/tasks/project/${pId}`, { params }),
  myTasks:       ()                    => api.get('/tasks/me/all'),
  get:           id                    => api.get(`/tasks/${id}`),
  create:        data                  => api.post('/tasks', data),
  update:        (id, data)            => api.put(`/tasks/${id}`, data),
  remove:        id                    => api.delete(`/tasks/${id}`),
  addComment:    (id, data)            => api.post(`/tasks/${id}/comments`, data),
  deleteComment: (id, commentId)       => api.delete(`/tasks/${id}/comments/${commentId}`),
};
export const dashboardAPI = {
  get: () => api.get('/dashboard'),
};
export default api;
