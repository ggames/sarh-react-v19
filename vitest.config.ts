import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  test: {
    cache: false,
    fsModuleCache: false,
    include: ['src/tests/**/*.test.{ts,tsx}', 'src/hooks/**/*.test.{ts,tsx}'],
    exclude: ['node_modules', 'src/**/*.spec.*'],
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./src/tests/setup.ts'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json-summary'],
      reportsDirectory: './coverage',
      include: ['src/**/*.{ts,tsx}'],
      exclude: [
        'src/tests/**',
        'src/**/*.test.*',
        'src/main.tsx',
        'src/vite-env.d.ts',
      ],
      thresholds: {
        lines: 9,
        functions: 29,
        branches: 44,
        statements: 9,
      },
    },
  },
});
