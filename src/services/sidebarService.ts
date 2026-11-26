import api from '@/api/api.axios';

export const fetchAllSidebar = () => api.get('/sidebar/all');
export const createSidebar = (payload: unknown) => api.post('/sidebar', payload);
export const updateSidebar = (id: number, payload: unknown) => api.put(`/sidebar/${id}`, payload);
export const deleteSidebar = (id: number) => api.delete(`/sidebar/${id}`);
