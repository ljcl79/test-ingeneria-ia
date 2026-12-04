import { Logger } from '@nestjs/common';

const DEV_SECRET = 'dev-only-secret-do-not-use-in-production';

export function jwtSecret(env: NodeJS.ProcessEnv = process.env): string {
  if (env.JWT_SECRET) {
    return env.JWT_SECRET;
  }
  if (env.NODE_ENV === 'production') {
    throw new Error('JWT_SECRET is required in production');
  }
  new Logger('Auth').warn(
    'JWT_SECRET is not set: using the development secret',
  );
  return DEV_SECRET;
}
