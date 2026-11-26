import api from '@/api/api.axios';

export const fetchAllPoint = () => api.get('/point/all');
export const createPoint = (payload: unknown) => api.post('/point', payload);
export const updatePoint = (id: number, payload: unknown) => api.put(`/point/${id}`, payload);
export const deletePoint = (id: number) => api.delete(`/point/${id}`);
