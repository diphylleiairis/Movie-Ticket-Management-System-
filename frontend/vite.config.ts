import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'
import type { ViteUserConfig } from 'vitest/config'

// https://vite.dev/config/
const config = ({ mode }: { mode: string }): ViteUserConfig => ({
  plugins: [react(), tailwindcss()],
  server: {
    proxy: Object.fromEntries(['/api', '/oauth2', '/login/oauth2/code'].map(path => [path, {
      target: process.env.BACKEND_PROXY_URL || (mode === 'local-db' ? 'http://127.0.0.1:28080' : 'http://localhost:8080'),
      changeOrigin: true,
    }])),
  },
  test: {
    include: ['tests/**/*.test.{ts,tsx}'],
    environment: 'jsdom',
  },
})

export default defineConfig(config)
