import type { ReactNode } from 'react';
import type { AsyncState } from '@/types/AsyncState';
import { Spinner } from './Spinner';

interface AsyncViewProps<T> {
  state: AsyncState<T>;
  children: (data: T) => ReactNode;
  empty?: ReactNode;
}

export function AsyncView<T>({ state, children, empty }: AsyncViewProps<T>) {
  if (state.status === 'loading') {
    return <Spinner />;
  }

  if (state.status === 'error') {
    return <div role="alert">{state.error ?? 'Error inesperado'}</div>;
  }

  if (state.data === undefined) {
    return <>{empty ?? null}</>;
  }

  return <>{children(state.data)}</>;
}
