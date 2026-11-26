import api from '@/api/api.axios';

export const fetchAllTransformation = () => api.get('/transformation/all');
export const createTransformation = (payload: unknown) => api.post('/transformation', payload);
export const updateTransformation = (id: number, payload: unknown) => api.put(`/transformation/${id}`, payload);
export const deleteTransformation = (id: number) => api.delete(`/transformation/${id}`);
