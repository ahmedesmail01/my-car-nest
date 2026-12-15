import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    env: { E2E_DB_NAME: ':memory:' },
    globals: true,
    root: './',
    include: ['**/*.e2e-spec.ts'],
  },
});
