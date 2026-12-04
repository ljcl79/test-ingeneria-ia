import { jwtSecret } from './jwt-secret.js';

describe('jwtSecret', () => {
  it('uses JWT_SECRET when set', () => {
    expect(jwtSecret({ JWT_SECRET: 'configured' })).toBe('configured');
  });

  it('fails in production without a secret', () => {
    expect(() => jwtSecret({ NODE_ENV: 'production' })).toThrow('JWT_SECRET');
  });
});
