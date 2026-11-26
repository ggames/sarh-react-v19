import api from '@/api/api.axios';

export const fetchAllPlant = () => api.get('/plant/all');
export const createPlant = (payload: unknown) => api.post('/plant/create', payload);
export const updatePlant = (id: number, payload: unknown) => api.put(`/plant/update/${id}`, payload);
export const deletePlant = (id: number) => api.delete(`/plant/${id}`);

export const createPlantPosition = createPlant;
export const updatePlantPosition = updatePlant;
