import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    globals: true,
    env: {
      JWT_SECRET: 'e2e-secret-with-at-least-32-bytes!!',
      DATABASE_PATH: ':memory:',
    },
    root: './',
    include: ['**/*.e2e-spec.ts'],
  },
});
