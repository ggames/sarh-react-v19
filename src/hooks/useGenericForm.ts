// Generic form hook to replace react-hook-form in simple forms
import { useState } from 'react';

/**
 * Hook for managing simple form state.
 * @param initialValues Initial values for the form fields.
 */
export const useGenericForm = <T extends object>(initialValues: T) => {
  const [values, setValues] = useState<T>(initialValues);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setValues((prev) => ({ ...prev, [name]: value }) as T);
  };

  const handleSubmit = (onSubmit: (data: T) => void) => (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(values);
  };

  return { values, setValues, handleChange, handleSubmit };
};
