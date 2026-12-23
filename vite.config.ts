import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import preloadApp from './scripts/preloadApp'
import prerender from './scripts/prerender'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), prerender(), preloadApp()],
})
