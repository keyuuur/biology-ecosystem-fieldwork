import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    // Three.js is intentionally isolated behind the post-briefing lazy boundary.
    // The current habitat chunk is ~640 kB raw; warn on material growth while
    // physical-iPad performance measurements remain an open release gate.
    chunkSizeWarningLimit: 650,
  },
  test: {
    environment: 'jsdom',
    setupFiles: './src/test/setup.ts',
    css: true,
  },
})
