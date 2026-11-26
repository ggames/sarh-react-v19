import api from '@/api/api.axios';

export const fetchAllRole = () => api.get('/role/all');
export const createRole = (payload: unknown) => api.post('/role', payload);
export const updateRole = (id: number, payload: unknown) => api.put(`/role/${id}`, payload);
export const deleteRole = (id: number) => api.delete(`/role/${id}`);
