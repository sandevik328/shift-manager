import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    // Every request that starts with /api is forwarded to our Express backend.
    // This way the frontend can simply call fetch('/api/...') without a full address.
    proxy: {
      '/api': 'http://localhost:5000',
    },
  },
})
