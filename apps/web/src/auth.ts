import { createAuthClient } from '@neon/auth';
import { BetterAuthReactAdapter } from '@neon/auth/react/adapters';
import { resolveAuthBaseUrl } from './authConfig';

const PRODUCTION_NEON_AUTH_URL =
  'https://ep-snowy-brook-bg4oqfnr.neonauth.c-9.eu-central-1.aws.neon.tech/fiberlearn/auth';

const authBaseUrl = resolveAuthBaseUrl(
  import.meta.env.VITE_NEON_AUTH_URL,
  import.meta.env.PROD,
  PRODUCTION_NEON_AUTH_URL,
);

export const authClient = createAuthClient(authBaseUrl, {
  adapter: BetterAuthReactAdapter(),
});
