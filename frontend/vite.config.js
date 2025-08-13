import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,      // specify the port
    open: true,      // automatically opens in browser
    host: true       // allows access via local network
  }
})
