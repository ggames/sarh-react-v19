import api from '@/api/api.axios';

export const fetchAllOrganization = () => api.get('/organization/all');
export const createOrganization = (payload: unknown) => api.post('/organization', payload);
export const updateOrganization = (id: number, payload: unknown) => api.put(`/organization/${id}`, payload);
export const deleteOrganization = (id: number) => api.delete(`/organization/${id}`);
