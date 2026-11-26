import api from '@/api/api.axios';

export const fetchAllPlanthistory = () => api.get('/planthistory/all');
export const createPlanthistory = (payload: unknown) => api.post('/planthistory', payload);
export const updatePlanthistory = (id: number, payload: unknown) => api.put(`/planthistory/${id}`, payload);
export const deletePlanthistory = (id: number) => api.delete(`/planthistory/${id}`);
