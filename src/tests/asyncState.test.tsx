import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { AsyncView } from '@/components/ui/AsyncView';
import {
  failureState,
  fromLegacyAsync,
  idleState,
  loadingState,
  successState,
  type AsyncState,
} from '@/types/AsyncState';

const renderView = (state: AsyncState<string>) =>
  render(<AsyncView state={state}>{(data) => <p>{data}</p>}</AsyncView>);

describe('AsyncState', () => {
  it('construye estados discriminados', () => {
    expect(idleState<string>()).toEqual({ status: 'idle' });
    expect(loadingState('previo')).toEqual({ status: 'loading', data: 'previo' });
    expect(successState('listo')).toEqual({ status: 'success', data: 'listo' });
    expect(failureState('falló')).toEqual({ status: 'error', error: 'falló' });
  });

  it('adapta el estado legacy de los slices', () => {
    expect(fromLegacyAsync([1], true)).toEqual({
      status: 'loading',
      data: [1],
    });
    expect(fromLegacyAsync([1], false, 'falló')).toEqual({
      status: 'error',
      error: 'falló',
      data: [1],
    });
    expect(fromLegacyAsync(undefined, false)).toEqual({ status: 'idle' });
  });
});

describe('AsyncView', () => {
  it('muestra spinner mientras carga sin datos', () => {
    const { container } = renderView(loadingState<string>());
    expect(container.firstChild).toHaveClass('animate-spin');
  });

  it('muestra el error cuando falla sin datos', () => {
    renderView(failureState<string>('No se pudo cargar'));
    expect(screen.getByRole('alert')).toHaveTextContent('No se pudo cargar');
  });

  it('muestra los datos cuando la operación terminó', () => {
    renderView(successState('listo'));
    expect(screen.getByText('listo')).toBeInTheDocument();
  });

  it('respeta el contenido vacío en idle', () => {
    render(
      <AsyncView state={idleState<string>()} empty={<p>Sin datos</p>}>
        {(data) => <p>{data}</p>}
      </AsyncView>
    );
    expect(screen.getByText('Sin datos')).toBeInTheDocument();
  });
});
