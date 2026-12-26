import { describe, expect, it } from 'vitest';
import { ApiError, authFailureKind, cloudErrorKind, cloudErrorMessages } from './cloudErrors';

describe('cloud errors', () => {
  it.each([
    [new ApiError(401), 'session'], [new ApiError(403), 'limit'], [new ApiError(404), 'missing'],
    [new ApiError(409, 4), 'conflict'], [new ApiError(409), 'duplicate'], [new ApiError(422), 'invalid'],
    [new ApiError(429), 'busy'], [new ApiError(503), 'unavailable'], [new TypeError('fetch'), 'network'],
  ])('classifies %s', (error, kind) => expect(cloudErrorKind(error)).toBe(kind));

  it('has every message in every language', () => {
    const keys = Object.keys(cloudErrorMessages.en);
    for (const messages of Object.values(cloudErrorMessages)) expect(Object.keys(messages)).toEqual(keys);
  });

  it('classifies sign-in failures', () => {
    expect(authFailureKind(401, undefined)).toBe('credentials');
    expect(authFailureKind(422, 'USER_ALREADY_EXISTS')).toBe('exists');
    expect(authFailureKind(429, undefined)).toBe('busy');
    expect(authFailureKind(500, 'X')).toBe('failed');
  });
});
