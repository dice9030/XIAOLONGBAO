import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

// Puertos propios de Wok & Fuego: dev 5230, preview 5231 (5173/5180/5190/5191/5200/5210/5211/5220 ocupados)
export default defineConfig({
  // GitHub Pages sirve el sitio en /<repo>/: el workflow pasa VITE_BASE; en local queda '/'
  base: process.env.VITE_BASE || '/',
  plugins: [react(), tailwindcss()],
  server: { port: 5230, strictPort: true, host: '127.0.0.1' },
  preview: { port: 5231, strictPort: true, host: '127.0.0.1' },
})
