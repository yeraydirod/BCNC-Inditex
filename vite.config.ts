import { fileURLToPath, URL } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv } from 'vite';

export default defineConfig(({ mode }) => {
  // Single source of truth for where the app is served from: Vite uses it for the asset
  // URLs and exposes it as `import.meta.env.BASE_URL`, which the router uses as its basename.
  const { VITE_BASE_PATH: base = '/' } = loadEnv(mode, process.cwd(), 'VITE_');
  if (!base.startsWith('/')) {
    throw new Error(
      `VITE_BASE_PATH must start with "/" but received "${base}". ` +
        'A relative base cannot be used with the router.',
    );
  }

  return {
    base,
    plugins: [react()],
    resolve: {
      alias: {
        '@tests': fileURLToPath(new URL('./tests', import.meta.url)),
        '@': fileURLToPath(new URL('./src', import.meta.url)),
      },
    },
  };
});
