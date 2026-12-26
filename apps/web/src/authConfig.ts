/** Resolve the public Neon Auth endpoint for the current build environment. */
export function resolveAuthBaseUrl(
  configuredUrl: string | undefined,
  isProduction: boolean,
  productionFallback: string,
): string {
  const value = configuredUrl?.trim() || (isProduction ? productionFallback : '');
  if (!value) {
    throw new Error(
      'Set VITE_NEON_AUTH_URL to a development-only Neon Auth endpoint before running Vite.',
    );
  }

  let parsed: URL;
  try {
    parsed = new URL(value);
  } catch {
    throw new Error('VITE_NEON_AUTH_URL must be a valid HTTPS URL.');
  }

  if (parsed.protocol !== 'https:' || !parsed.hostname) {
    throw new Error('VITE_NEON_AUTH_URL must be a valid HTTPS URL.');
  }

  return parsed.toString().replace(/\/$/, '');
}
