import { isDesign, type Design } from './optical';

const MAX_SHARE_CHARS = 8000;

/** The design travels in the URL fragment, which browsers do not send to the server. */
export function encodeDesign(design: Design): string | null {
  const bytes = new TextEncoder().encode(JSON.stringify(design));
  const text = btoa(Array.from(bytes, (b) => String.fromCharCode(b)).join(''))
    .replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  return text.length <= MAX_SHARE_CHARS ? text : null;
}

export function decodeDesign(text: string): Design | null {
  if (!text || text.length > MAX_SHARE_CHARS) return null;
  try {
    const binary = atob(text.replace(/-/g, '+').replace(/_/g, '/'));
    const value: unknown = JSON.parse(new TextDecoder().decode(Uint8Array.from(binary, (c) => c.charCodeAt(0))));
    return isDesign(value) && value.nodes.length <= 200 ? value : null;
  } catch {
    return null;
  }
}
