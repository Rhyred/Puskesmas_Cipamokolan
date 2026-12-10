import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react()],
  server: {
    host: '0.0.0.0',
    port: 3000,
    allowedHosts: [
      'sb-7ir6kgwhkjem.vercel.run',
      '.vercel.run', // optional: covers dynamic v0 preview subdomains,
      'elitebook.macaque-matrix.ts.net',
    ],
  },
  preview: {
    host: '0.0.0.0',
    port: 3000,
  },
})
