import { useState } from 'react';

export const useForm = <T>(initialValues: T, onSubmit: (data: T) => Promise<void>) => {
  const [values, setValues] = useState<T>(initialValues);
  const [status, setStatus] = useState<'idle'|'loading'|'error'|'success'>('idle');
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setValues({ ...values, [e.target.name]: e.target.value });
  };
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('loading');
    try {
      await onSubmit(values);
      setStatus('success');
    } catch {
      setStatus('error');
    }
  };
  return { values, status, handleChange, handleSubmit };
};
