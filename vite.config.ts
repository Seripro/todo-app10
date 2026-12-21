import { cloudflare } from '@cloudflare/vite-plugin'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [cloudflare()],
  build: {
    rollupOptions: {
      input: 'src/pages.tsx',
      output: {
        entryFileNames: 'assets/[name].js'
      }
    },
    minify: true
  }
})
