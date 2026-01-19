import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'
import { fileURLToPath } from 'url'

// https://vite.dev/config/
const __dirname = path.dirname(fileURLToPath(import.meta.url))

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src'),
    },
  },
  server: {
    middlewareMode: false,
    headers: {
      // Allow unsafe-eval for Redux DevTools in development
      'Content-Security-Policy': "script-src 'self' 'unsafe-eval' 'unsafe-inline' https: http://localhost:*; style-src 'self' 'unsafe-inline' https:; img-src 'self' data: https:;",
    },
  },
})
