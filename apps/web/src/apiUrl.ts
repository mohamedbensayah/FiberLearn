// The desktop shell serves the page from its own origin, where "/api/..." reaches no server.
const HOSTED_API = 'https://fiberlearn-y6m4.onrender.com';

export function resolveApiUrl(path: string, page: { protocol: string; hostname: string }): string {
  const desktop = page.protocol === 'tauri:' || page.hostname === 'tauri.localhost';
  return desktop ? `${HOSTED_API}${path}` : path;
}

export const apiUrl = (path: string): string => resolveApiUrl(path, window.location);
