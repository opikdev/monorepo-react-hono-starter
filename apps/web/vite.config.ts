import babel from '@rolldown/plugin-babel';
import tailwindcss from '@tailwindcss/vite';
import { tanstackRouter } from '@tanstack/router-plugin/vite';
import react, { reactCompilerPreset } from '@vitejs/plugin-react';
import { playwright } from '@vitest/browser-playwright';
import { msw } from 'msw/vite';
import { defineConfig } from 'vite';

export default defineConfig(({ mode }) => {
  const isTest = mode === 'test';
  const compile = process.env.COVERAGE !== 'true';

  return {
    plugins: [
      tanstackRouter({ autoCodeSplitting: !isTest }),
      react(),
      compile && babel({ presets: [reactCompilerPreset()] }),
      tailwindcss(),
      isTest && msw({ mode: 'worker-only' }),
    ],
    resolve: { tsconfigPaths: true },
    server: {
      port: 3000,
      proxy: { '/api': { target: process.env.API_URL ?? 'http://localhost:3001' } },
    },
    test: {
      include: ['src/**/*.test.{ts,tsx}', 'test/**/*.test.{ts,tsx}'],
      setupFiles: ['test/setup.ts'],
      browser: {
        enabled: true,
        headless: true,
        provider: playwright(),
        instances: [{ browser: 'chromium' }],
      },
      coverage: {
        provider: 'v8',
        include: ['src/**/*.{ts,tsx}'],
        exclude: ['src/main.tsx', 'src/routeTree.gen.ts'],
        thresholds: { lines: 90, branches: 90, functions: 90, statements: 90 },
      },
    },
  };
});
