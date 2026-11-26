import { expect, test } from 'vitest';
import { setTokens, getAccessToken, clearTokens } from '../utilities/tokenStorage';

test('almacena y recupera token', () => {
  setTokens({ accessToken: 'abc123' });
  expect(getAccessToken()).toBe('abc123');
  clearTokens();
  expect(getAccessToken()).toBeNull();
});
