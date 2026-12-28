import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  test: {
    environment: 'node',
    // Only unit tests: Playwright specs must not be picked up by Vitest.
    include: ['src/**/*.test.ts'],
  },
})
