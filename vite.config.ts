import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import preloadApp from './scripts/preloadApp'
import prerender from './scripts/prerender'
import rapierWasm from './scripts/rapierWasm'
import securityPolicy from './scripts/securityPolicy'
import weightLimits from './scripts/weightLimits'

/**
 * The libraries that the application needs at the start, apart from its code:
 * they seldom change, so an update does not download them again.
 */
const LIBRARIES: [name: string, packages: RegExp][] = [
  ['three', /node_modules[\\/]three[\\/]/],
  ['rapier', /node_modules[\\/]@dimforge[\\/]/],
  ['interface', /node_modules[\\/](react|react-dom|react-i18next|i18next|i18next-browser-languagedetector|scheduler)[\\/]/],
]

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), rapierWasm(), prerender(), preloadApp(), weightLimits(), securityPolicy()],
  build: {
    rollupOptions: {
      output: { manualChunks: (id) => LIBRARIES.find(([, packages]) => packages.test(id))?.[0] },
    },
    // scripts/weightLimits.ts looks after it
    chunkSizeWarningLimit: 1000,
  },
})
