import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  // GitHub Pages serves a project site from a folder named after the repository.
  base: '/react-invoice-form/',
  plugins: [react(), tailwindcss()],
  test: {
    environment: 'node',
    // Only unit tests: Playwright specs must not be picked up by Vitest.
    include: ['src/**/*.test.ts'],
  },
})
