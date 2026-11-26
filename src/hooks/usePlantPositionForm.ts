import { useState } from 'react';
import * as plantService from '@/services/plantService';

/**
 * Hook para manejar formularios de posición de planta (creación/actualización).
 *
 * @param initialValues Valores iniciales del formulario.
 * @returns objetos y handlers para usar en componentes.
 */
export const usePlantPositionForm = <T extends object>(initialValues: T) => {
  const [values, setValues] = useState<T>(initialValues);
  const [status, setStatus] = useState<'idle' | 'loading' | 'error' | 'success'>('idle');

  // Helper to update nested fields using dot notation (e.g., "agent.id")
  const setField = (path: string, value: unknown) => {
    setValues((prev) => {
      const keys = path.split('.');
      const next = { ...prev } as Record<string, unknown>;
      let current = next;
      for (let i = 0; i < keys.length - 1; i++) {
        const key = keys[i];
        const nested = (current[key] ?? {}) as Record<string, unknown>;
        current[key] = { ...nested };
        current = nested;
      }
      current[keys[keys.length - 1]] = value;
      return next as T;
    });
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    // If name contains a dot, treat it as nested path
    if (name.includes('.')) {
      setField(name, value);
    } else {
      setValues((prev) => ({ ...prev, [name]: value }) as T);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('loading');
    try {
      const id = (values as { id?: number }).id;
      if (id) {
        await plantService.updatePlantPosition(id, values);
      } else {
        await plantService.createPlantPosition(values);
      }
      setStatus('success');
    } catch (err) {
      console.error(err);
      setStatus('error');
    }
  };

  return { values, status, handleChange, handleSubmit, setField, setValues };
};

