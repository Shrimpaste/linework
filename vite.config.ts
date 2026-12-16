import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { downloadKit } from './scripts/archive'

export default defineConfig({
  base: './',
  plugins: [react(), downloadKit()],
  server: {
    port: 5173,
    fs: {
      deny: ['.env', '.env.*', '*.{crt,pem}', '**/.git/**', '**/.art-study/**', '**/.qa/**'],
    },
  },
})
