import api from './apiConfig.js';

export const taskApi = {
  getTasks: (params = {}) => api.get('/api/tasks', { params }),
  createTask: (taskData) => api.post('/api/tasks', taskData),
  updateTask: (id, taskData) => api.put(`/api/tasks/${id}`, taskData),
  deleteTask: (id) => api.delete(`/api/tasks/${id}`),
};