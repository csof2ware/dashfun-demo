import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    host: '0.0.0.0',
    allowedHosts: ['c8bc-186-204-63-190.ngrok-free.app', '23db-186-204-63-190.ngrok-free.app']
  }
})
