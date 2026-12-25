import { createAuthClient } from '@neon/auth';
import { BetterAuthReactAdapter } from '@neon/auth/react/adapters';

export const authClient = createAuthClient(
  'https://ep-snowy-brook-bg4oqfnr.neonauth.c-9.eu-central-1.aws.neon.tech/fiberlearn/auth',
  {
    adapter: BetterAuthReactAdapter(),
  },
);
