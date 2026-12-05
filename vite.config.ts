import { defineConfig } from 'vitest/config'
import vue from '@vitejs/plugin-vue'
import { fileURLToPath, URL } from 'node:url'

export default defineConfig({
  // "/" for the custom domain; set BASE_PATH=/sub-path/ to serve from a sub-path.
  base: process.env.BASE_PATH ?? '/',
  plugins: [vue()],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  server: { port: 3000 },
  test: {
    environment: 'jsdom',
    include: ['tests/**/*.spec.ts'],
  },
})
