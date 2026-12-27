import { describe, expect, it } from 'vitest';
import { resolveApiUrl } from './apiUrl';

describe('resolveApiUrl', () => {
  it('keeps relative paths on the web', () => {
    expect(resolveApiUrl('/api/v1/health', { protocol: 'https:', hostname: 'example.org' })).toBe('/api/v1/health');
    expect(resolveApiUrl('/api/v1/health', { protocol: 'http:', hostname: '127.0.0.1' })).toBe('/api/v1/health');
  });

  it('targets the hosted API from the desktop shell (Linux and Windows origins)', () => {
    const expected = 'https://fiberlearn-y6m4.onrender.com/api/v1/health';
    expect(resolveApiUrl('/api/v1/health', { protocol: 'tauri:', hostname: 'localhost' })).toBe(expected);
    expect(resolveApiUrl('/api/v1/health', { protocol: 'http:', hostname: 'tauri.localhost' })).toBe(expected);
  });
});
