import { useState } from 'react';
import * as agentService from '@/services/agentService';

/**
 * Hook para manejar formularios de agente (creación/actualización).
 *
 * @param initialValues Valores iniciales del formulario.
 * @returns objetos y handlers para usar en componentes.
 */
export const useAgentForm = <T extends object>(initialValues: T) => {
  const [values, setValues] = useState<T>(initialValues);
  const [status, setStatus] = useState<'idle' | 'loading' | 'error' | 'success'>('idle');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setValues(prev => ({ ...prev, [name]: value }) as T);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('loading');
    try {
      // Si el payload contiene un id asumimos edición, de lo contrario creación.
      const id = (values as { id?: string | number }).id;
      if (id) {
        await agentService.updateAgent(id, values);
      } else {
        await agentService.createAgent(values);
      }
      setStatus('success');
    } catch (err) {
      console.error(err);
      setStatus('error');
    }
  };

  return { values, status, handleChange, handleSubmit, setValues };
};
