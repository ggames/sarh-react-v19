import api from '@/api/api.axios';

export const fetchAllPlantreport = () => api.get('/plant-report/all');
export const createPlantreport = (payload: unknown) => api.post('/plant-report', payload);
export const updatePlantreport = (id: number, payload: unknown) => api.put(`/plant-report/${id}`, payload);
export const deletePlantreport = (id: number) => api.delete(`/plant-report/${id}`);
