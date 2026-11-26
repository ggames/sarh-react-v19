import { render, screen, fireEvent } from '@testing-library/react';
import { expect, test } from 'vitest';
import { ErrorBoundary } from '../components/ErrorBoundary';

function BadComponent(): never {
  throw new Error('boom');
}

test('muestra fallback cuando hay error', () => {
  render(
    <ErrorBoundary fallbackTitle="Fallo">
      <BadComponent />
    </ErrorBoundary>
  );

  expect(screen.getByText(/Fallo/)).toBeInTheDocument();
  expect(screen.getByText(/boom/)).toBeInTheDocument();

  const btn = screen.getByRole('button', { name: /Reintentar/i });
  fireEvent.click(btn);
});
