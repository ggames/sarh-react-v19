export type AsyncStatus = 'idle' | 'loading' | 'success' | 'error';

export interface AsyncState<T> {
  status: AsyncStatus;
  data?: T;
  error?: string;
}

export const idleState = <T>(): AsyncState<T> => ({ status: 'idle' });

export const loadingState = <T>(data?: T): AsyncState<T> => ({
  status: 'loading',
  data,
});

export const successState = <T>(data: T): AsyncState<T> => ({
  status: 'success',
  data,
});

export const failureState = <T>(error: string, data?: T): AsyncState<T> => ({
  status: 'error',
  error,
  data,
});

export const fromLegacyAsync = <T>(
  data: T | undefined,
  loading: boolean,
  error?: string | null
): AsyncState<T> => {
  if (error) return failureState(error, data);
  if (loading) return loadingState(data);
  if (data === undefined) return idleState<T>();
  return successState(data);
};
