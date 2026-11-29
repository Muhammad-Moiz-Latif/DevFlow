import { defineConfig } from 'vite'
import path from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    headers: {
      'Cross-Origin-Opener-Policy': 'same-origin-allow-popups',
      'Cross-Origin-Embedder-Policy': 'unsafe-none',   // or 'credentialless'
    }
  },
  build: {
    rollupOptions: {
      output: {
        // Stable vendor chunks: they change rarely, so returning visitors keep them cached across deploys.
        manualChunks(id) {
          if (!id.includes('node_modules')) return;
          if (/[\/]node_modules[\/](react|react-dom|react-router|scheduler)[\/]/.test(id)) return 'react-vendor';
          if (id.includes('@tanstack')) return 'query-vendor';
          if (/socket\.io|engine\.io|@socket\.io/.test(id)) return 'socket-vendor';
        },
      },
    },
  },
  plugins: [
    tailwindcss(),
    react()],
})
