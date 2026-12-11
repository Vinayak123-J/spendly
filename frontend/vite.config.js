import { fileURLToPath } from 'node:url';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  const backendDir = fileURLToPath(new URL('../backend/', import.meta.url));
  const { PORT = '5000' } = loadEnv(mode, backendDir, 'PORT');

  return {
    plugins: [react()],
    server: {
      host: '127.0.0.1',
      strictPort: true,
      proxy: {
        '/api': `http://127.0.0.1:${PORT}`,
      },
    },
  };
});
