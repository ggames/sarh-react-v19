import api from '@/api/api.axios';

export const fetchAllSuborganizational = () => api.get('/suborganizational/all');
export const createSuborganizational = (payload: unknown) => api.post('/suborganizational', payload);
export const updateSuborganizational = (id: number, payload: unknown) => api.put(`/suborganizational/${id}`, payload);
export const deleteSuborganizational = (id: number) => api.delete(`/suborganizational/${id}`);
