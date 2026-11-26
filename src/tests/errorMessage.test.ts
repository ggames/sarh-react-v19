import { describe, expect, it } from 'vitest';
import { stringifyError } from '@/utils/errorMessage';

describe('stringifyError', () => {
  it('conserva la representación exacta que usaban los thunks', () => {
    expect(stringifyError(new Error('Network'))).toBe('Error: Network');
    expect(stringifyError('fallo')).toBe('fallo');
    expect(stringifyError({ code: 1 })).toBe('[object Object]');
  });
});
