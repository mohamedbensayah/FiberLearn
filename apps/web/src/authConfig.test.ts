import { describe, expect, it } from 'vitest';
import { resolveAuthBaseUrl } from './authConfig';

describe('Neon Auth endpoint configuration', () => {
  const productionUrl = 'https://auth.example.test/project/auth';

  it('uses an explicit HTTPS endpoint when configured', () => {
    expect(
      resolveAuthBaseUrl('https://dev.example.test/fiberlearn/auth', false, productionUrl),
    ).toBe('https://dev.example.test/fiberlearn/auth');
  });

  it('requires an explicit endpoint in development', () => {
    expect(() => resolveAuthBaseUrl(undefined, false, productionUrl)).toThrow(
      'Set VITE_NEON_AUTH_URL',
    );
  });

  it('keeps the existing production endpoint as the fallback', () => {
    expect(resolveAuthBaseUrl(undefined, true, productionUrl)).toBe(productionUrl);
  });

  it.each([
    'http://auth.example.test/auth',
    'not-a-url',
    'https://user:password@auth.example.test/auth',
    'https://auth.example.test/auth?redirect=https://other.example',
    'https://auth.example.test/auth#fragment',
  ])('rejects invalid or unsafe endpoint %s', (value) => {
    expect(() => resolveAuthBaseUrl(value, false, productionUrl)).toThrow(
      'VITE_NEON_AUTH_URL',
    );
  });
});
