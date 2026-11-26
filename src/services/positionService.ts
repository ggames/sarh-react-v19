import api from '@/api/api.axios';

export const fetchAllPosition = () => api.get('/position/all');
export const createPosition = (payload: unknown) => api.post('/position', payload);
export const updatePosition = (id: number, payload: unknown) => api.put(`/position/${id}`, payload);
export const deletePosition = (id: number) => api.delete(`/position/${id}`);
