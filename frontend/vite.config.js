// Keep the React server on port 3000 and proxy API calls to Node on port 3010.
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

const localServer = {
  host: '127.0.0.1',
  port: 3000,
  strictPort: true,
  proxy: { '/api': 'http://127.0.0.1:3010' },
};

export default defineConfig({ plugins: [react()], server: localServer, preview: localServer });
