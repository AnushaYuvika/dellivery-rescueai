
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

function getOpsApiKey() {
  const envPath = resolve(process.cwd(), '../backend/.env');
  const envFile = readFileSync(envPath, 'utf8');

  const match = envFile.match(/^OPS_API_KEY\s*=\s*(.*)$/m);

  if (!match) {
    throw new Error('OPS_API_KEY not found in backend/.env');
  }

  return match[1].trim().replace(/^["']|["']$/g, '');
}

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
        configure(proxy) {
          const opsApiKey = getOpsApiKey();

          proxy.on('proxyReq', (proxyReq) => {
            proxyReq.setHeader('x-ops-api-key', opsApiKey);
          });
        }
      }
    }
  }
});
