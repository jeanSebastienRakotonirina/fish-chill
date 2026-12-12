import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// Dans Docker, "localhost" désigne le conteneur frontend lui-même.
// docker-compose définit VITE_PROXY_TARGET=http://fishchill-backend:3000
// En local hors Docker : http://localhost:3100 (port hôte mappé)
const target = process.env.VITE_PROXY_TARGET || 'http://localhost:3100'

export default defineConfig({
  plugins: [vue()],
  server: {
    host: true,
    port: 5173,
    proxy: {
      '/api': {
        target,
        changeOrigin: true
      }
    },
    allowedHosts: [
      'localhost',
      '.ngrok-free.dev',
      '.ngrok-free.app',
      '.ngrok.io'
    ]
  }
})
