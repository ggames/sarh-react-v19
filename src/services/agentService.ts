import api from '@/api/api.axios';

export const fetchAgent = (id: string) => api.get(`/agents/${id}`);
export const createAgent = (payload: unknown) => api.post('/agents', payload);
export const updateAgent = (id: string | number, payload: unknown) => api.put(`/agents/${id}`, payload);
